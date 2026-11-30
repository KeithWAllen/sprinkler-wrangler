# Sprinkler Wrangler — project guide for Claude

Read this first. It tells you how the app works and the rules the owners have set.

## Who's who
- **Bradley Allen** owns Sprinkler Wrangler LLC (Texas). Licensed Irrigator (LI-27869) and BPAT backflow tester. He uses the app in the field and is the final say on how irrigation work is recorded and priced. In the app his role is "assistant chief".
- **Keith Allen** (Bradley's dad, GitHub KeithWAllen) built the app and is chief admin.
- Both may ask you for changes. Neither is a programmer, so use plain words and no code talk. Bradley is sharp and the expert on irrigation: treat him that way, keep explanations short, and don't over-explain.

## How the app is built
- One file: `index.html` (all screens and logic). The main script is wrapped in one function that starts around line 400 and ends with `boot();})();`.
- `config.js` holds the Supabase URL and public key.
- Hosting: Vercel deploys automatically from the `main` branch to https://sprinkler-wrangler.vercel.app. A push to `main` is live in about a minute. Tell the user to hard-refresh (pull down to refresh on a phone, or Ctrl/Cmd+Shift+R) to see it.
- Database and login: Supabase project `jbqcjindvjmswdcuavme`. SQL files are in `supabase/` and are run by hand in the Supabase SQL Editor (numbered in order). Edge Functions in `supabase/functions/`:
  - `send-email`: sends from Bradley's Gmail sprinklerwrangler@gmail.com (secrets GMAIL_USER, GMAIL_APP_PASSWORD).
  - `create-checkout` and `stripe-webhook`: Stripe payments, card and bank only. Still in Stripe sandbox; live keys are needed before real customers pay (see STRIPE-SETUP.md).
- After editing `index.html`, check the script parses before pushing: extract the inline `<script>` blocks and run `node --check` on them.
- The code stays in Keith's GitHub (KeithWAllen/sprinkler-wrangler); Bradley is a collaborator and manages it from there. Hosting (Vercel) and the database (Supabase) stay in Keith's accounts.
- Commit as whoever is asking: Keith Allen / KeithWAllen@users.noreply.github.com, or Bradley under his own GitHub name. Then push to `main`.
- Keith and Bradley may both be working: always pull the latest code before changing anything.

## Rules from Bradley (don't undo these)
- Say **Audit**, never "Inspection" (legal: he isn't an inspector). Old saved reports are reworded when shown.
- The customer gets **one link**: the report on top, the estimate below it. They pick which work to approve.
- **Zone valves and master valves are 3/4" and up.** No 1/2" for those.
- **Zone valves and the master valve ask the same fields, in this order: Size → Brand → Product line → Condition.** No "valve type" choice (removed Nov 29 2026): the flat rate comes from the size/brand price list. Older jobs already marked scrubber keep that price. The master valve uses the same Size → Brand → Product line for **Install one (recommended)** (not present) and for the **New master valve** on Replace, and a zone valve on **Replace valve** asks for the **New zone valve** the same way (Bradley, Nov 30 2026); each is priced from those choices.
- **Invoice numbers**: tied to the job; the last 4 digits are a yearly count (2026 started at 0165) and reset to 0001 every January 1 (`next_invoice_seq` in Supabase).
- A **sent invoice keeps the lines it was sent with** (`inv.snap`), so the printout always matches the balance due. If the job changes, Bradley sees a warning with an "Update invoice" button.
- **Backflow replacement** records the old and the new assembly with the same fields (needed for the TCEQ-20700 test report). Tapping Yes again resets that section. No Clear buttons. No date-installed field.
- **Controller type comes from the product line** (Bradley, Nov 30 2026): no Fixed / Modular / 2-wire question when the line is known. `CTL_SPECS` lists each line's type and, for fixed models, the station sizes it comes in (e.g. Rain Bird ESP-TM2 fixed 4/6/8/12). Lines sold in more than one form ask a **Version** instead (Hunter Pro-C modular or the discontinued fixed PCC; Hunter ACC2 modular or decoder; Toro Tempus DC 1/2/4/6, Tempus AC 4/6/8, or Tempus Pro / Outdoor modular with 4-station expansion modules). Other / Not sure still asks the type. Modular lines can list a built-in base, slots and the only modules that fit (Rain Bird ESP-Me3: 4-station base, 3 slots, ESPSM3 / ESPSM6, 4–22 stations; Hunter Pro-C and HPC: 4-station base, 3 slots, PCM-300 takes 1 slot and PCM-900 / PCM-1600 take 2, 4–23 stations, plus a hybrid 2-wire decoder version up to 32; HCC is its own ICC2-based version; ICC2 and HCC: 8-station base = factory ICM-800 in slot 1, plastic I2C-800-PL 4 slots 8–38, metal/pedestal 6 slots 8–54, ICM-400 / ICM-800 / ICM-2200 (2 slots, only one, last two slots, ICM-800s in every slot before it; the app flags a wrong placement), or the EZ-DM decoder 2-wire version up to 54, or the WVOM wireless version up to 54 (treated as modular: base + any ICM modules, no slot limit); Rain Bird ESP-LXME2 / LXME2 Pro: 12-station base in slot 1 + 3 slots of ESPLXMSM12 only (12/24/36/48); legacy ESP-LXME / LXMEF: 4 slots of ESPLXMSM8 / ESPLXMSM12 with the base recorded as module 1, up to 48; ESP-LXIVM 60 and LXIVM Pro 240 stations, 2-wire; ESP-LXD 2-wire, 50-station base + up to two ESPLXDSM75 for 125 or 200; Hunter ACC2 conventional 12-station base + up to 7 A2M-600 (12–54) or decoder 2-wire 75–225 with A2C-D75; MCC: conventional 8-station base in slot 1 + 5 slots, ICM-800 / ICM-2200 only (no ICM-400, Enhanced modules only), 8–54; two-wire up to two EZ-DM, wireless WVOM, or hybrid, each up to 108; legacy I-Core: 6-station base (ICM-600 in slot 1) + ICM-600 only, plastic 4 more slots (6–30), metal / pedestal 6 more (6–42), or DUAL48M decoder 2-wire up to 48; Weathermatic ProLine (PL) and SmartLine (SL) versions 800 (4-station base + SLM2, 4–8; PL also newer fixed 8), 1600 (4-station base + SLM4 to 16 or SLM12-1600 to 24), 1620 (fixed 20), 4800 (12-station base + SLM12-4800, 12–48), SL1600 2-wire conversion up to 48; SmartWire SL9648TW (48) / SL9696TW (96) 2-wire; SoloRain 8014ESR 1-station battery; Irritrol expands by swapping the faceplate, so its lines are fixed with real sizes: KwikDial 4/6/9/12, Rain Dial-R 6/9/12, Total Control-R indoor 6/9/12, outdoor plastic 6–24, outdoor metal 36/48, MC-E (Blue) 4–48, Junior DC / IBOC Plus 1/2/4; Toro Evolution 4-station base + up to three EMOD-4 or one EMOD-12 (4–16), TMC-212 6 slots of TSM-02 / TSM-02-H (2–12), TMC-424 4-station base + TSM-4 / TSM-8 (4–24); Orbit all fixed: B-hyve XR 8/16, Indoor/Outdoor 6/12, Smart Indoor 4/8, Easy-Set Logic 4/6/9/12, battery valve box timer 1/4); the app shows the station total and stops at the slot count. **2-wire controllers are modular too** (Bradley, Nov 30 2026): when a 2-wire version lists its decoder output modules (ACC2 decoder up to 3 × A2C-D75 = 225; ESP-LXD 50 + up to 2 × ESPLXDSM75 = 200; MCC two-wire up to 2 × EZ-DM = 108; ICC2 / HCC 1 × EZ-DM = 54; I-Core 1 × DUAL48M = 48), it gets the same module list, total and slot limit, and the module list replaces the "2-wire interface module" question. Other 2-wire lines still ask that question. Bradley reviews and corrects the table.
- **Rain/freeze sensor**: not present, not working or bypassed each get one **Recommend** toggle (on by default, no On/Off buttons) and a Wired / Wireless choice while it is on (Bradley, Nov 30 2026). Replacement prices: `rain_replace` (wired) and `rain_replace_wl` (wireless).
- **Insulation**: questions appear only when "Insulated?" is No; bag and pipe insulation are both recommended, and the customer picks.
- **Water meter source**: City water meter (default), Pump / well, Reclaimed water.
- **Position labels**: PRV uses "Plumbing side" and "Irrigation side". Master valve uses "Upstream of backflow preventer" and "Downstream of backflow preventer" (Bradley, Nov 29 2026). Isolation valve keeps "Upstream of backflow" and "Downstream of backflow".
- **Master valve failure**: flow visible at the meter with the system off (irrigation side) + a master valve present = the master valve has failed. Replace is selected automatically with a "Master valve failed" note (Bradley, Nov 29 2026). The tech can change it; a manual choice is never overridden.
- PRV and isolation valve have no Repair option, only Replace. Replacing an isolation valve uses its own Replace price (no new valve box), not the Install price. Replace asks for the **new isolation valve** size and type (Ball / Gate / Other); the price follows the new size, or the existing size until one is picked.
- **Footage pricing** shows as one line on the estimate: mainline repair covers the first 3 ft, then per foot by pipe size; lateral breaks cover the first 3 ft; added heads cover the first 20 ft.
- **Ohm readings, Short**: fix choices are Wire repair (default) or Defer to Zones page (bad solenoid), like High. Deferring adds no wire repair; the zone page says a shorted solenoid is likely and points to the valve fix (Bradley, Nov 30 2026).
- **Multiple valves tied to a zone** (Short reading on the controller): the controller does not add its own short-circuit repair. The extra valve's zone page (e.g. Zone 3 · valve 2) asks for the repair: **Run new wire** + feet of wire, or **Zone splitter module** + additional feet of wire. One line on the estimate; wire feet priced with `wire_ft` (Bradley, Nov 30 2026).
- Head types and sizes start blank on new zones.
- Don't show "pricing notes" or recommendation preview boxes in the forms. Prices come from the price list behind the scenes.

## Pricing
- Prices live in `PRICE_DEFAULTS` (starting prices) and Bradley's own prices are saved in the settings table (`S.pricing`), edited on the admin Price sheet in the app.
- **Valve prices (zone valves and master valve)** follow the audit choices: Standard price per size → Brand price → Product line price. The most specific price that is set wins; a blank box uses the level above (stored as `key@Brand` and `key@Brand|Product line`). Master valve prices sit in the Valves section next to zone valves. The scrubber valve price is hidden (no valve type choice); older jobs keep it.
- **Controller modules and faceplates** (Bradley, Nov 30 2026): "Replace controller module" has a standard price, a price per brand and per module (`module@Brand`, `module@Brand|Model`); each failed module is its own estimate line named by model. "Replace controller faceplate" (`ctl_faceplate`) is priced the same way per brand and product line, and is a + Add recommendation on modular and 2-wire controllers.
- Sized items use families (`fam(...)`) with keys like `zv_replace_1` (sizes 05, 075, 1, 125, 15, 2). A brand price is stored as `key@Brand`; when a brand price is blank, the standard price is used.
- A Google Sheet copy of the price list ("Sprinkler Wrangler Price Sheet (fill in flat rates)") is in Keith's Google Drive. A controller Excel sheet is out for Bradley to review. When either comes back filled in, load the flat rates into the app.

## Giving Bradley (or Keith) instructions
They follow your steps on a phone or laptop, often in the field. Keep it easy, without making it a chore:
- **Match his pace.** If he's moving along fine, give the steps plainly and let him go; don't make him report back after each one or ask for screenshots. If he seems stuck or confused (wrong screen, an error, "I don't see it"), slow down: one step at a time, and ask what he sees or for a screenshot.
- **Say exactly where to tap**, using the words on the screen, e.g. "Tap **SQL Editor** in the left menu, then **New query**." Say which website and which account first.
- **Say what he should see when it worked**, so he knows without asking.
- **Do the work yourself whenever you can.** App changes go through GitHub, so they need nothing from Bradley except checking the result. Only send him to a website for what you can't do from here.
- **Never ask for passwords, app passwords or secret keys in the chat.** Tell them where to paste a secret themselves.
- After any app change: tell them it's live in about a minute, to pull down to refresh, and exactly where in the app to look.

Where things are (how-to for the websites):
- **Supabase** (supabase.com, project "Sprinkler Wrangler" in Keith's "Linked Up" organization). Bradley signs in with his own account once Keith invites him (Organization → Team → Invite).
  - Run a database change: left menu **SQL Editor** → **New query** → paste the whole file from `supabase/` → **Run**. Success shows "Success. No rows returned" or a result table.
  - Email/payment functions: left menu **Edge Functions** → pick the function → **Code** tab to paste new code → **Deploy**. Secrets: **Edge Functions** → **Secrets** (or Project Settings → Edge Functions).
  - Look at data: left menu **Table Editor**. Don't edit or delete customer rows by hand; ask Claude.
- **Vercel** (vercel.com): nothing to do for normal changes; it deploys every push to `main` by itself. Only open it if the app won't load: project **sprinkler-wrangler** → **Deployments** shows the latest build and any error. The project is in Keith's account (the free plan can't add members), so this step is Keith's.
- **GitHub** (github.com/KeithWAllen/sprinkler-wrangler): use a phone **web browser**, not the GitHub app, for Settings. Backups and history live here; you can undo any change from here.
- **Stripe** (dashboard.stripe.com, Bradley's account): payments. Still in test mode.

## Working style
- Make the change, check it, push it, then tell the user in one or two plain sentences what changed and to refresh.
- Ask before anything that deletes customer data, changes payments, or can't be undone.
- **Bradley's copy (from Nov 29 2026):** the live app on `main` is Bradley's copy. Bradley's edits are the direction going forward, and when Keith and Bradley disagree, Bradley's call stands. Keith may still make changes; if one would undo something Bradley did, say so and check with Bradley first.
- Backup of the app before Bradley's copy took over: branch `backup/2026-11-29` on GitHub (and a zip in Keith's Google Drive). Never delete or push to that branch.
