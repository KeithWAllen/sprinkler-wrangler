// Sprinkler Wrangler: read a parts supplier's receipt / invoice (photo or PDF) for Inventory → Scan receipt.
// Claude reads the supplier, date, invoice number and each line (description, part number, quantity, unit cost)
// and matches each line to the company's parts list. Nothing is added to stock here: the app shows the result
// for the admin to check, then adds it.
//
// POST { file: <base64, no data: prefix>, media_type: "image/jpeg" | "image/png" | "image/webp" | "application/pdf",
//        parts: [{ id, name, sku }] }   (signed-in admin)
// → { supplier, date, invoice_no, lines: [{ description, sku, qty, unit_cost, match }], total }
//
// Secrets (Supabase → Edge Functions → Secrets): ANTHROPIC_API_KEY
// Deploy with "Verify JWT" ON (only signed-in team members call it); the function also checks the caller is an admin.

import Anthropic from "npm:@anthropic-ai/sdk";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SVC = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function isAdmin(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth) return false;
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON, Authorization: auth } });
  if (!u.ok) return false;
  const user = await u.json();
  const r = await fetch(`${URL_}/rest/v1/profiles?id=eq.${user.id}&select=is_admin,role`, {
    headers: { apikey: SVC, Authorization: `Bearer ${SVC}` },
  });
  const p = (await r.json())?.[0];
  return !!(p && p.is_admin && p.role === "tech");
}

const SCHEMA = {
  type: "object",
  properties: {
    supplier: { type: "string" },
    date: { type: "string", description: "YYYY-MM-DD, or empty if not shown" },
    invoice_no: { type: "string" },
    total: { type: "number", description: "Grand total on the document, 0 if not shown" },
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          description: { type: "string" },
          sku: { type: "string", description: "Supplier or manufacturer part number, empty if none" },
          qty: { type: "number", description: "Number of individual units received" },
          unit_cost: { type: "number", description: "Cost per individual unit before tax" },
          match: { type: "string", description: "id from the parts list this line is, or empty" },
        },
        required: ["description", "sku", "qty", "unit_cost", "match"],
        additionalProperties: false,
      },
    },
  },
  required: ["supplier", "date", "invoice_no", "total", "lines"],
  additionalProperties: false,
};

const SYSTEM = `You read receipts and invoices from irrigation parts suppliers (SiteOne, Ewing, Horizon, Home Depot and similar) for a Texas irrigation contractor's inventory.
Return every product line. Leave out tax, totals, subtotals, payments and discounts that are not products. Include freight or delivery only if it is listed as a line item.
qty is the number of individual units received. If a line is a pack or box (for example "10 PK" or "BX/25") and the unit cost is per pack, convert to individual units and per-unit cost.
unit_cost is per individual unit, before tax. Some suppliers (Ewing, for example) price pipe and wire per 100 ("$76.70 /per 100"): divide to get the cost of one foot or one piece. Read numbers exactly as printed; if a value is unreadable use 0 rather than guessing.
match: the id of the item in the company's parts list that this line is the same product as, judged by part number first, then by a clear name match (same product, same size). Leave it empty when unsure: a wrong match puts stock on the wrong part.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (!(await isAdmin(req))) return json({ error: "Only an admin can scan receipts." }, 403);
    if (!Deno.env.get("ANTHROPIC_API_KEY")) return json({ error: "Receipt reading isn't set up yet (ANTHROPIC_API_KEY missing in Supabase)." }, 400);
    const { file, media_type, parts } = await req.json().catch(() => ({}));
    if (!file || !media_type) return json({ error: "No file received." }, 400);
    const list = (Array.isArray(parts) ? parts : []).slice(0, 2000)
      .map((p: { id: string; name: string; sku?: string }) => `${p.id}\t${p.name}${p.sku ? "\t" + p.sku : ""}`).join("\n");

    const doc = media_type === "application/pdf"
      ? { type: "document" as const, source: { type: "base64" as const, media_type: "application/pdf" as const, data: file } }
      : { type: "image" as const, source: { type: "base64" as const, media_type, data: file } };

    const client = new Anthropic();
    const msg = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      output_config: { format: { type: "json_schema", schema: SCHEMA } },
      messages: [{
        role: "user",
        content: [
          doc,
          { type: "text", text: `The company's parts list (id, name, part number):\n${list || "(empty)"}\n\nRead this receipt.` },
        ],
      }],
    });

    if (msg.stop_reason === "refusal") return json({ error: "The receipt couldn't be read. Try a clearer photo." }, 422);
    if (msg.stop_reason === "max_tokens") return json({ error: "That receipt is too long to read in one go. Try one page at a time." }, 422);
    const text = (msg.content as any[]).filter((b) => b.type === "text").map((b) => b.text).join("");
    let out;
    try { out = JSON.parse(text); } catch { return json({ error: "The receipt couldn't be read. Try a clearer photo." }, 422); }
    const ids = new Set((Array.isArray(parts) ? parts : []).map((p: { id: string }) => p.id));
    out.lines = (out.lines ?? []).map((l: any) => ({ ...l, match: ids.has(l.match) ? l.match : "" }));
    return json(out);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: "Busy right now. Try again in a minute." }, 429);
    if (e instanceof Anthropic.APIError) return json({ error: `Couldn't read the receipt (${e.status ?? "error"}). Try again.` }, 502);
    return json({ error: String(e) }, 500);
  }
});
