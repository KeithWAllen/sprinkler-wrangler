# Turning on "Scan receipt" (Inventory)

Inventory → **📷 Scan receipt** reads a parts supplier's receipt or invoice (photo or PDF) with Claude and fills in the
lines for you to check before they're added to stock. It needs one function and one key in Supabase.

## 1. Get a Claude API key (Bradley or Keith)
1. Go to **console.anthropic.com** and sign in (or sign up) with the business account.
2. **Settings → Billing**: add a card and a few dollars of credit. Each receipt costs a few cents to read.
3. **Settings → API keys → Create key**, name it "Sprinkler Wrangler receipts". Copy it. Don't paste it in any chat.

## 2. Supabase (Keith, or Bradley once invited to the project)
1. **Edge Functions → Deploy a new function → Via editor**: name it exactly `read-receipt`, paste all of
   `supabase/functions/read-receipt/index.ts`, leave **Verify JWT ON**, **Deploy**.
2. **Edge Functions → Secrets**: add `ANTHROPIC_API_KEY` = the key from step 1.

## 3. Check it
In the app: **Inventory → 📷 Scan receipt** → take a photo of a receipt. After up to a minute you see
"Check the receipt" with the supplier and each line. Pick where each line goes (an existing part, **+ New part**, or
**Skip**), fix any quantity or cost, choose **Add to** (Shop or a truck), then **Add to stock**.
