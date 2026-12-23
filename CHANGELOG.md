# Sprinkler Wrangler change log

Every change to the app, newest first, from when Bradley started making changes (Nov 29, 2026).
Bradley and Keith both add to this file, so each of you can see what the other changed.

**Each entry**
- **What**: the change, in plain words
- **Where**: where to find it in the app
- **Check**: how to tell it works
- **Status**: one of
  - **Works ✓** (who checked, date)
  - **Broken ✗** (what went wrong)
  - **Not checked yet**
  - **Waiting on setup** (needs something done outside the app first)
- **Who** and **Code**: who asked for it, and the GitHub change number(s), to find or undo it

**Keeping it up to date**: Claude adds an entry for every change, set to "Not checked yet". When you try something,
tell your Claude what happened ("the box ovals work", "Pay now never turned Paid") and it updates the status.
If something breaks, the Code numbers show exactly which change to look at or undo.

---

## Open issues

- None right now. (Stripe test payment never turning Paid: **fixed Dec 18** — see below.)

---

## Dec 23, 2026

### Audit trial link
- **What**: A test version to send to someone: https://sprinkler-wrangler.vercel.app/?audit opens the app with the audit only. Home shows just the Jobs list (a sample job, and + New job to start their own). A job shows only Details, Mainline, Controllers, 2-Wire, Zones, Map, Estimate and Report. No Dispatch, Customers, Invoices, Inventory, Status, Score or settings. Everything stays on their device and never touches your real data; Start over resets it.
- **Where**: The link above
- **Check**: Open the link in a private window: only Jobs at the top; open the sample job: audit tabs only
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: Audit trial link

## Dec 19, 2026

### Office role (Dellen Allen)
- **What**: New team role **Office** for office staff who dispatch. Its own role (not assistant chief): full access to everything in the app, including deleting jobs and customers, except **removing team members**. Not a technician: she doesn't show up when assigning jobs or crew, or as a column on the Dispatch board. She lands on Dispatch when she signs in. Dellen Allen is set to Office.
- **Where**: Team page (role picker: Technician / Admin / Assistant chief / Office); Dellen's account
- **Check**: Dellen signs in: she lands on Dispatch, her name menu says Office, and she isn't a column on the board
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 443ac91, 4e575a9

### Pay by bank hidden for now
- **What**: The customer invoice link shows only **Pay by card** (full amount). The Pay by bank button is hidden until ACH is turned on in Stripe. A note tells the customer they can save the discount by paying with check, cash or Zelle. Bring it back by asking Claude once ACH Direct Debit is on.
- **Where**: Customer invoice link (unpaid invoice)
- **Check**: Open a sent invoice's link: one button, Pay by card
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: d3fdc26

## Dec 18, 2026

### Online payments now turn invoices Paid
- **What**: Stripe's "paid" notice was being turned away by Supabase (the stripe-webhook function had "Verify JWT" on), so
  invoices stayed Unpaid after a customer paid. Fixed: stripe-webhook and create-checkout redeployed from GitHub with
  Verify JWT off; new webhook in Bradley's Stripe sandbox (3 checkout events) and its signing secret saved as
  `STRIPE_WEBHOOK_SECRET`; `STRIPE_ALLOW_DIRECT=true` so payments go straight to Bradley's own Stripe account (Connect with
  Stripe isn't used). Pay by bank needs ACH Direct Debit turned on in Stripe (not done yet).
- **Where**: Customer invoice link → Pay now
- **Check**: Test card 4242 4242 4242 4242: invoice turns Paid within a minute
- **Status**: **Works ✓** (Bradley and Keith, Dec 18 — INV-121826-1096-0171, $95 card, Paid)
- **Who**: Keith and Bradley · **Code**: Supabase setup (no app code change)

### Talk-through goes on to Controllers, then Zones
- **What**: After the Mainline ("Is there another water source?" No) the talk-through goes straight on to the Controllers, then the Zones. Controllers asks every question in page order: location, brand, product line, zones, power, version, base parts and modules (OK / failed, another module?), faceplate, rain / freeze sensor, wire readings zone by zone, programs (start times, water days, seasonal %, minutes zone by zone), each recommendation "Add it?", notes, another controller? The 2-wire tree stays tap-only. The 🎙 also shows on the Controllers tab to start there.
- **Where**: Mainline or Controllers tab → 🎙
- **Check**: Finish the Mainline by voice; it says "Now the controllers" and keeps going
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 72208a5

### Talk-through on the Mainline page
- **What**: The 🎙 now shows on the Mainline page too. It asks every Mainline question in page order, with the same logic as the page: water source, water on, meter number, reading, flow with the system off, where, cause, leak and repairs, then backflow, PRV, isolation valve, master valve, custom items, notes, and "Is there another water source?" (yes asks if the mainline is looped, then starts the next one). Well skips the meter questions. Answers set off the same automatic picks as tapping (RPZ, master valve failed, insulation, repair pins). Say stop, repeat, skip or undo anytime; every question has tap answers.
- **Where**: Mainline tab → 🎙 (needs Enable voice control in the account menu)
- **Check**: Open Mainline, tap 🎙, answer by voice; the page fills in as you go
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: f00a15c

### No "Add photo" buttons on problem items
- **What**: Removed the "Add photo" button under problem answers (like No power) on the Mainline, Controllers and Zones pages. Use the floating 📷 button instead. Photos already saved on an item still show.
- **Where**: Mainline, Controllers, Zones pages
- **Check**: Controllers → Power to controller? No: Cause shows, no Add photo button
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: dc9e89d

### Job header shows only the customer's name
- **What**: The line above the customer's name at the top of a job (job number, Residential / Commercial, status) is gone. Just the name shows. Same on the arrival page.
- **Where**: Top of any open job
- **Check**: Open a job: the brown header shows only the customer's name
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: eb1128e

## Dec 15, 2026

### Controller programming has its own section on the report
- **What**: Programming moved out of the controller's findings into its own **Controller programming** section,
  right after Issues and solutions. Each program is a table: start times, water days, seasonal adjust, minutes for
  each zone and the total per cycle (controller name on top when there's more than one). The emailed text version
  has it as its own block too.
- **Where**: Job → Report (and the customer's link once the report is sent)
- **Check**: Enter a program on the Controllers tab; the Report shows the Controller programming section.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: f8b3fd0

## Dec 12, 2026

### Add emitter (drip)
- **What**: Drip zones have **Add emitter** (+ / −), $8 each to start (Price sheet: "Add drip emitter").
  The estimate shows "Add drip emitter" with the count. Saying "add six emitters" in the voice walk-through works too.
- **Where**: Job → Zones → Drip → Add emitter
- **Check**: Tap + three times; the Estimate shows 3 × Add drip emitter.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: ae44fcf

### Move head
- **What**: Each head type and size on a zone (spray, MP, rotor) now has **Move head**, and shrub risers have
  **Move shrub riser**. Starting price $65 each (change it on the Price sheet: "Move head (relocate)" and
  "Move shrub riser (relocate)"). The estimate shows e.g. "Move head (relocate) — 4" spray". Saying "move two heads"
  in the voice walk-through works too.
- **Where**: Job → Zones → pick the head type and size → Move head (+ / −)
- **Check**: Tap + on Move head; the Estimate shows the line under that zone.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 153d8a9

## Dec 5, 2026

### Locate valve on the master valve
- **What**: The master valve now has the same **Valve buried? Add with the repair → Locate valve** button as zone
  valves, priced as "Locate buried valve — master valve" (same price as the zone valve locate). Its Condition list
  also has **Unknown**, which reminds you to tap Locate valve.
- **Where**: Job → Mainline → Master valve (Present: Yes)
- **Check**: Tap Locate valve; the Estimate shows "Locate buried valve — master valve" under that mainline.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 205db70

## Dec 4, 2026

### Voice training: clearer message when the phone mishears
- **What**: Bradley said "clay" and the phone wrote "play"; the screen made that look like a mistake. It now says
  "The phone wrote 'play'. That's OK: from now on the app reads 'play' as Clay…", and saying the word again shows a ✓
  instead of learning it twice.
- **Where**: Your name (top right) → Voice training
- **Check**: Say a word the phone gets wrong, then Say it again: ✓.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 68a5bdf

### Voice control setting and voice training
- **What**: Voice control is now a setting for each tech. Tap your name (top right) → **🎙 Enable voice control**.
  The 🎙 button on the Zones tab only shows when it's on. The first time you turn it on, **Voice training** opens:
  it shows 52 job words one at a time (yes, done, spray, rotor, nozzle, solenoid, loam, PGV, Rain Bird…); tap and
  say each one. When the phone writes down something else (say "roter" for rotor), the app saves that for you and
  fixes it during the voice walk-through from then on. Redo it any time with **Voice training** in the same menu;
  **Forget everything it learned** clears it. Saved per tech on that phone.
- **Where**: Your name (top right) → Enable voice control / Voice training
- **Check**: Turn it on, do the training, then use 🎙 on the Zones tab; words it missed before should come through.
- **Status**: Not checked yet (tested on a demo copy with a simulated voice)
- **Who**: Bradley
- **Code**: 0a444a8

### Talk-through hears you better, plus tap answers
- **What**: Bradley: "it seems to have a hard time understanding me". It now waits a moment after it stops talking
  before listening (so it doesn't hear itself), keeps listening through short pauses instead of cutting you off,
  shows the words as it hears them, fixes common sound-alikes (router → rotor, spread → spray, muzzle → nozzle,
  loan → loam, solar noid → solenoid, PGB → PGV, rainbow → Rain Bird…), and checks every guess the phone makes,
  keeping the one that fits the question. Every question also shows tap buttons on the bar (Yes / No, soil, sun,
  head types, sizes, brands, product lines, valve size / condition / repair, Done) for when it's noisy.
- **Where**: Job → Zones → 🎙
- **Check**: Answer a few questions out loud in the yard; if one is misheard, tap the answer on the bar instead.
- **Status**: Not checked yet (tested on a demo copy with a simulated voice)
- **Who**: Bradley
- **Code**: 1f53d33

### Talk-through audit asks every zone question
- **What**: Bradley: "it skips over valuable information". The voice walk-through now asks everything on the Zones
  page, in page order: location, soil, sun, head brand and line, head types and sizes, repairs, line breaks (size,
  feet, tree roots), heads to add, tied-valve fix, valve size / brand / line / condition, passing water, valve
  repair, new valve, locate valve, notes. Questions already filled in on screen are skipped. Working zones still get
  the setup questions (no repair questions). Anything it can't match (extra symptom detail, a repair it can't price,
  an unknown product line) is saved in the zone notes instead of dropped. "Next", "stop" etc. only count as commands
  when they are the whole answer, so "next to the front door" is saved as the location.
- **Where**: Job → Zones → 🎙
- **Check**: Talk through one zone that isn't working and one that is; the zone page and estimate match what you said.
- **Status**: Not checked yet (tested on a demo copy with a simulated voice)
- **Who**: Bradley
- **Code**: 5a66fab

### Talk-through audit (voice)
- **What**: A 🎙 button on the Zones tab (bottom left). Tap it and the app reads each question out loud and fills in
  what you say, zone by zone: "Zone 2. Is it fully working?" (yes → next zone) → "What's wrong with it?" (won't turn
  on, won't shut off, low pressure, broken, leak, misting) → "What head types?" (spray, rotor, MP, shrub, drip,
  bubbler) → "What sizes?" (4 / 6 / 12) → "What repairs?" (e.g. "replace two nozzles and raise one four inch spray
  head", "replace one six inch rotor"; it repeats back what it added; say "done") → "Valve repair? Solenoid, rebuild,
  replace, or none" → next zone. Anytime: "stop", "skip", "repeat", "undo", "next zone", "zone 7". A bar shows the
  question and what it heard, with Repeat / Skip / Undo / Stop buttons. Repairs drop map pins like tapping +.
  Uses the phone's own speech (Chrome on Android, Safari on iPhone); works through a Bluetooth headset.
- **Where**: Job → Zones → 🎙
- **Check**: Say "no", "spray", "four", "replace two nozzles", "done", "none": Zone shows 2 × replace 4" spray nozzle.
- **Status**: Not checked yet (tested on a demo copy with a simulated voice)
- **Who**: Bradley
- **Code**: 94d5066

## Dec 3, 2026

### Dispatch tab moved left of Jobs
- **What**: Home tabs now read Customers, Dispatch, Jobs, Invoices, Reminders, Inventory (technicians: Dispatch, Jobs,
  Inventory).
- **Where**: Home screen tab row
- **Check**: Dispatch sits just left of Jobs.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 574a56f

### Arrival page when the technician opens their job (replaces the Today tab)
- **What**: No Today tab. When the assigned technician (lead or crew) opens one of their open jobs and isn't clocked
  in, a full page comes up first, like the old controller setup page: time window, customer, address, status, big gate
  code, **🧭 Navigate** (Apple Maps too on iPhone), **Call** / **Text**, **Office notes** and **Customer notes**, and
  **Clock in**, which unlocks within about 800 ft of the property (Clock in anyway for bad GPS, marked off site).
  Clock in takes them into the job; **Go to the job without clocking in** skips it. While clocked in, the job's
  Details tab shows "You're clocked in since …" with **Clock out**; the office sees everyone's times there.
- **Where**: Jobs → tap a job you're assigned to
- **Fix (Dec 3)**: It only came up when the job was opened from the Jobs list, not when the app reopened straight into
  the job after a refresh. Now it comes up the first time the job opens in a session, any way it is opened (and again
  each time it is opened from the list) until the tech clocks in.
- **Fix 2 (Dec 3)**: The preloaded training job (and any job in training mode or the demo) now gets the arrival page
  too, even though it isn't assigned to anyone, and its location isn't checked, so Clock in is always open there.
- **Check**: Assign yourself a job, open it from Jobs: the arrival page shows; Clock in opens the job.
- **Status**: Not checked yet (tested on a demo copy)
- **Who**: Bradley
- **Code**: e00a5d8, 679267e, 7ea691e

### Today page for technicians, with clock in / out
- **What**: New **Today** tab (first tab; technicians land on it when they sign in). It lists the tech's jobs for
  today in time order. Each job card shows the time window, customer, address, **status**, a big **gate code**,
  **🧭 Navigate** (Google Maps directions; iPhones also get Apple Maps), **Call** and **Text**, the office's
  **job notes** (Problem reported / dispatch notes) and the **customer's notes** from their profile, other crew on the
  job, and **Open job**. **Time on site**: Clock in unlocks when the phone is within about 800 ft of the property
  (the address is looked up on the map once; the job's satellite-view spot is used if set). Farther away it says how
  far ("You're 3.4 mi away"). **Clock in anyway** is there for bad GPS and is marked off site with the distance.
  Clock out shows the time on site. The office sees each tech's clock in / out times on the job's Details tab.
- **Where**: Home → Today; job → Details (Time on site)
- **Check**: Schedule a job for a tech today; on their phone Today shows it; Clock in is greyed out until on site.
- **Status**: Replaced the same day by the arrival page below (Bradley didn't want a Today tab)
- **Who**: Bradley
- **Code**: c85aa25

### Day board: drag, drop and stretch
- **What**: On the Dispatch day board, press a job and drag it to another time or technician (it snaps to the half
  hour; the board scrolls sideways when you drag to the edge). Pull the bar at the bottom of a job to make it longer
  or shorter in half-hour steps. A quick tap still picks the job up for tap-to-place. Jobs that overlap in one
  column now sit side by side instead of on top of each other.
- **Where**: Home → Dispatch → Day board
- **Check**: Drag a job to another tech at 2 PM: it moves and its window reads 2:00–4:00 PM. Pull its bar down one hour:
  it reads 2:00–5:00 PM.
- **Status**: Not checked yet (tested on a demo copy with a mouse; needs a try on a phone)
- **Who**: Bradley
- **Code**: 85cb58a

### Dispatch day board
- **What**: The **Dispatch** tab (was "Dispatch docket") opens on a **Day board** like Jobber / Housecall Pro /
  ServiceTitan: one column per technician, 7 AM–7 PM in half hours, each job a colored block sized by its time, with
  each tech's job count and hours. ‹ / › / Today / date picker to change day. **Waiting to be scheduled** lists open
  jobs with no date, no tech or no time. Tap a job, then tap a time in any tech's column: it moves there (date, start,
  technician; the arrival window updates to match). While a job is picked up: −30 / +30 min, Open job, Unschedule,
  Cancel. Helpers on a crew show as dashed blocks in their column. Technicians see only their own column, read-only.
  The old route list and truck load list are under **Route & load**.
- **Where**: Home → Dispatch
- **Fix (Dec 3)**: The time column was a white strip in dark mode with tiny grey times. Now it matches the page, with
  bold hours ("8 AM") right-aligned against the grid, solid hour lines and faint half-hour lines.
- **Fix 2 (Dec 3)**: While a job is picked up, every half hour in every column now shows as its own slot with its
  time written in it (7:00, 7:30 …), solid lines on the hour, dashed on the half hour, so you can see where to tap.
- **Check**: Pick a job from "Waiting to be scheduled", tap 9:00 in a tech's column: the block appears there and the
  job's Details show that date, tech and window.
- **Status**: Not checked yet (tested on a demo copy)
- **Who**: Bradley
- **Code**: c12797e, cdeb39e, b306bd0

### Several technicians on one job
- **What**: Details tab → Dispatch now has **Lead technician** plus **Also on this job**: add more technicians
  (tap a name to take them off). Everyone on the crew sees the job in their Jobs list and Dispatch docket and gets the
  new-job alert; the Jobs list technician filter finds the job under any of them. To work together safely, saving a job
  now merges in what the other person saved: two people editing different zones, mainlines, controllers, payments or
  fields at the same time both keep their work (if both change the very same field, the last one to save wins).
- **Where**: Job → Details → Dispatch
- **Check**: Add a second tech; both phones open the job; one edits Zone 1, the other Zone 2: both edits stay.
- **Status**: Not checked yet (merge tested on Claude's copy; crew picker needs the live team list)
- **Who**: Bradley
- **Code**: c4e6100

## Dec 2, 2026

### Bank, check and cash discount
- **What**: Card pays the invoice total; bank transfer, check, cash (and Zelle) get a discount, 3% by default.
  - **Admin settings → Invoices & payments**: "Discount for paying by bank transfer, check or cash (%)" (0 turns it off).
  - Every unpaid invoice (printout, text copy, customer link) shows "Pay by bank transfer, check or cash: $92.15
    (3% discount, you save $2.85). Card payments: $95.00."
  - Customer link: two buttons, **Pay by bank: $92.15** and **Pay by card: $95.00**.
  - Recording a check / cash / bank / Zelle payment ticks "apply the 3% discount" and fills in the discounted amount;
    the discount is saved as its own line ("Bank / check / cash discount (3%)"), separate from money received, so the
    invoice reads Paid and Paid shows the real money in. Removing the payment removes its discount.
  - Server: create-checkout charges the discounted amount by bank transfer only for the bank button, and the full
    amount by card only for the card button; stripe-webhook credits the discount line so the invoice turns Paid.
- **Where**: Admin settings → Invoices & payments; job → Invoice tab; customer invoice link
- **Check**: Invoice for $95, record a Check: amount fills $92.15, discount ticked; record: Paid $92.15, Discount $2.85,
  balance $0.
- **Status**: In-app part: Not checked yet. Online bank / card buttons: **Waiting on setup** (Keith redeploys
  create-checkout and stripe-webhook from GitHub in Supabase; ACH must be turned on in Stripe)
- **Who**: Bradley
- **Code**: 389829b

### Demo link for interested parties
- **What**: https://sprinkler-wrangler.vercel.app/?demo opens the whole app in demo mode: no sign-in, never connects
  to the company database, so none of your customers, jobs, prices, team or inventory are visible. It runs on the
  visitor's own device with a sample practice job and the app's starting prices; what they enter stays on their
  device. A **Demo** banner has **Reset demo** and **Leave demo**. It stays in demo after a refresh.
- **Where**: the link above
- **Check**: Open the link in a private window: Demo banner, only "Practice Customer".
- **Status**: Not checked yet (Claude's test with the live settings: no database calls)
- **Who**: Bradley
- **Code**: 79bc3ee

### Zone run times follow seasonal adjust
- **What**: Changing a program's **Seasonal adjust %** now rescales every zone's minutes: 10 min at 100% → 5 min at
  50%; 10 min typed at 50% → 20 min at 100%. The app remembers each zone's time at 100%, so going back and forth
  doesn't drift. Times round to whole minutes (at least 1). The total shows the minutes the controller actually runs.
- **Where**: Controllers → Programming → Program → Seasonal adjust %
- **Check**: 10 min on each zone at 100%, change to 50%: each zone shows 5 and the total halves.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 99e19f0

### Program total updates while typing
- **What**: A program's "min total" now updates as each zone's minutes are typed (it only refreshed after leaving
  the page before, so it showed 0). With seasonal adjust other than 100% it also shows the adjusted total, e.g.
  "25 min total (20 min at 80%)".
- **Where**: Controllers → Programming → Program A
- **Check**: Type 5 in Z1–Z5: the header reads 25 min total.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: b08670f

### Details tab (left of Mainline)
- **What**: The job status bar and the customer card with its Details form no longer sit on top of every audit page.
  They have their own **Details** tab, first in the row, left of Mainline. The tab shows a dot (needs info) until the
  customer name, address, city and phone or email are filled in. "Go to Details" on the Report tab opens it.
- **Where**: Job → Details tab
- **Check**: Mainline, Controllers and Zones start with their own content; Details shows status, customer and the form.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 413672b

### Zones list folds up
- **What**: Tap **Zones ▾** at the top of the Zones page to fold the zone buttons away (tap again to show them).
  Folded, it shows "85 zones · 12 working · open: Z2" with **‹ Z1** and **Z3 ›** to step to the previous / next zone.
  Stays folded while you move between zones.
- **Where**: Job → Zones tab, top card
- **Check**: With a zone open, tap Zones ▾: the buttons hide and ‹ / › step through the zones.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 61d0ccc

### Tied valves: repair picked on valve 1
- **What**: When several valves are tied to one zone (Short + "Multiple valves tied to zone"), the **Valves tied
  together** repair (Run new wire / Zone splitter module + feet) now shows on the zone's first valve (e.g. Zone 1)
  instead of Zone 1 · valve 2. Valve 2's page says the repair is picked on valve 1. The estimate line is under Zone 1.
  Jobs that already had the repair on valve 2 move it to valve 1 when opened.
- **Where**: Zones → Zone 1 (valve 1); Estimate
- **Check**: Short on zone 1 + Multiple valves tied: Zone 1 shows the repair choice, Zone 1 · valve 2 doesn't.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: a9443a5

### Materials section removed from the Price sheet
- **What**: Took the Materials section, the "+ Materials" under each price and the materials import off the Price
  sheet, at Bradley's request. Inventory (parts, Parts per repair, Ewing order import) is unchanged.
- **Where**: Admin settings → Prices
- **Check**: The Price sheet has no Materials section and no "+ Materials" links.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 3efaa01

### Import materials from Google Sheets, Excel or CSV
- **What**: Materials (top of the Price sheet) → **Import a list**: choose an Excel or CSV file, **Paste cells** copied
  from Google Sheets / Excel, or paste a **Google Sheets link** (sheet shared "Anyone with the link"). One material per
  row or per column; it finds the Name (Material / Description…) and Cost (Price…) headers, with optional Unit and
  Part #, and reads Ewing-style "/per 100" prices. A preview shows each material as New or Update (old cost), with
  tick boxes, before **Import**. Same name or part # = cost updated, otherwise added.
- **Where**: Admin settings → Prices → Materials → Import a list
- **Check**: Paste two rows "Name / Cost" from a Google Sheet: the preview lists them, Import adds them.
- **Fix (Dec 2)**: Bradley's Google Sheet came in as 108 × "PVC Schedule 40" at the client price. Now the name is built
  from the item, size and connection columns (with a category like "PVC Schedule 40" in front when it has a number),
  and the cost comes from a Cost / Wholesale column before any Price column; Client / Sell / Retail price and Markup %
  are skipped. Google Sheets link confirmed working (Bradley).
- **Status**: Removed (Bradley, Dec 2: took the materials section off the Price sheet)
- **Who**: Bradley
- **Code**: 8e4cf08, 60fd509

### Materials on the Price sheet
- **What**: A **Materials** section at the top of the Price sheet: your materials with unit and cost (edit a cost and
  every repair using it updates), plus **New material** to add one. Under every price line there's **+ Materials**:
  add the materials that repair uses with quantities; the line then shows "Materials $X · $Y after materials". It's
  the same list as Inventory → Parts per repair, so a repair marked Done also takes those materials off the truck.
  Admin only; customers never see it.
- **Where**: Admin settings → Prices → Materials (top), and + Materials under each price
- **Check**: Add "1\" valve" at $22, open + Materials on Replace zone valve 1", add it: the line shows Materials $22.
- **Status**: Removed (Bradley, Dec 2: took the materials section off the Price sheet)
- **Who**: Bradley
- **Code**: 2560ca7

### No 1 1/4" zone or master valves
- **What**: Zone valves and master valves no longer offer 1 1/4" (sizes are 3/4", 1", 1 1/2", 2"), on the audit
  (existing, new and install sizes) and on the Price sheet. An older job already marked 1 1/4" shows "(as entered)"
  and is priced at 1 1/2".
- **Where**: Zones → Zone valve; Mainline → Master valve; Price sheet → Valves
- **Check**: Master valve Size list: 3/4", 1", 1 1/2", 2".
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 615f73c

### Austin price check removed
- **What**: Took the Austin price check section (comparison, parts cost and parts lists) off the Price sheet, at
  Bradley's request. The Austin starting prices stay.
- **Where**: Admin settings → Prices
- **Check**: The Price sheet no longer has the Austin price check section.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 821fc7a

### Austin price check: parts list per repair
- **What**: Each repair in the Austin price check now lists the parts it uses with their cost, e.g. "1\" valve $22 ·
  Fittings $3 · Primer & glue $1 · Wire connectors $2". Your own parts (Inventory → Parts per repair) show when set,
  with quantities; otherwise the typical list.
- **Where**: Admin settings → Prices → Austin price check (under each repair name)
- **Check**: Replace zone valve, 1" shows its 4 parts adding up to the Parts column.
- **Status**: Removed (Bradley, Dec 2: whole section taken out)
- **Who**: Bradley
- **Code**: a52ac2e

### Austin price check: parts cost
- **What**: The Austin price check now has a **Parts** column (material cost of each repair) and shows what's left
  "after parts" under your price. Parts come from Inventory → Parts per repair when you've set them ("yours", your
  part costs); otherwise a typical Texas supply-house contractor price ("typical", Dec 2026 estimate, 1" sizes,
  fittings and glue included), e.g. solenoid $15, 1" zone valve $28, rebuild kit $10, RPZ 1" $500, PRV 1" $180,
  controller $150, 2-wire decoder $80.
- **Where**: Admin settings → Prices → Austin price check
- **Check**: Set Parts per repair for "Replace solenoid" in Inventory: its Parts shows your cost marked "yours".
- **Status**: Removed (Bradley, Dec 2: whole section taken out)
- **Who**: Bradley
- **Code**: ff15b15

### Austin price check on the Price sheet
- **What**: A new **Austin price check** section at the top of the Price sheet lists 26 common repairs with your price
  (what you typed, or the starting price if you haven't set one), the published Austin range, and **In range / Below /
  Above**. The header counts how many are in range, below and above.
- **Where**: Admin settings → Prices → Austin price check (tap to open)
- **Check**: Open it: your typed prices show without "(starting price)" and get a verdict.
- **Status**: Removed (Bradley, Dec 2: whole section taken out)
- **Who**: Bradley
- **Code**: c3d8f07

### Starting prices set to Austin-area rates
- **What**: The app's starting prices (the ones used wherever no price of your own is set) moved from DFW sample rates
  to Austin-area rates, mostly 10–20% higher. Examples: diagnostic fee $85 → $95, labor $80 → $95/hr, 1" zone valve
  replace $165 → $210, valve rebuild $95 → $110, solenoid $75 → $85, lateral break $125 → $150, 1" mainline break
  $325 → $360, backflow test $95 → $110, RPZ replace $650 → $750, controller replace $275 → $325, 2-wire decoder
  $120 → $145. **Prices you already typed on the Price sheet are not changed.** Sources: Angi and HomeGuide Austin
  cost pages, Austin contractor and backflow tester sites (Dec 2026).
- **Where**: Admin settings → Prices (the grey "standard" / sample figures and any blank boxes)
- **Check**: A price you never set shows the new number; a price you set stays yours.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: b647357

## Dec 1, 2026

### Orbit and Hydro-Rain controllers from Bradley's sheet
- **What**: Loaded "Orbit Irrigation Controllers and Modules" (Bradley, Dec 1):
  - Orbit: new line **Easy Dial / Super Dial** 4 / 6 / 9. B-hyve, Easy-Set Logic and the battery timer already matched.
  - New controller brand **Hydro-Rain** (Orbit's commercial B-hyve Pro line):
    - **HSC (High Station Count)**: conventional 16–48 (2 factory HSC-800-MD + up to 4 more, 8 each), or with the
      **HSC-6300-DM** 2-wire module up to 63.
    - **HRC 400** 8 / 16, **HRC 100-C** 4 / 6 / 9 / 12, **HRC 990 / 900** battery 4.
    - **CMS** battery / cellular: CMS-1VDC-MD (1) or CMS-4VDC-MD (4) valve pods, up to 2, max 8.
- **Where**: Controllers tab → Brand (Hydro-Rain is new); Price sheet → Replace controller
- **Check**: Brand Hydro-Rain → HSC → conventional shows the module list with 2 factory HSC-800-MD.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 6d3b96c

### Irritrol controllers updated from Bradley's sheet
- **What**: Loaded "Irritrol Irrigation Controllers and Modules" (Bradley, Dec 1): new lines **Life Series (Wi-Fi)**
  6 / 9 / 12 and **Junior Max** 4 / 6 / 8. Junior DC / IBOC Plus now asks the Version: Junior DC 1 / 2 / 4 or
  **IBOC Plus 4 / 8 / 12** (it was wrongly 1 / 2 / 4). Everything else already matched (all Irritrol lines are fixed;
  no station modules, no 2-wire). The Total Control-R outdoor metal 36 / 48 version from earlier is kept (not on the sheet).
- **Where**: Controllers tab → Irritrol; Price sheet → Replace controller
- **Check**: Irritrol → IBOC Plus shows 4 / 8 / 12.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 96d316f

### Weathermatic controllers updated from Bradley's sheet
- **What**: Loaded "Weathermatic Irrigation Controllers and Modules" (Bradley, Dec 1):
  - **PL1600 / SL1600**: 3 slots, left to right: up to 3 SLM4 (16), or **one** SLM12-1600 with SLM4s (16 / 20 / 24). The
    module list warns if two SLM12-1600s are entered.
  - **2-wire 1600**: new PL1600 version and the SL1600 2-wire version now take one **SLM16DM / SLM24DM / SLM48DM**
    decoder module (16 / 24 / 48 stations).
  - New version **SmartLine Solar (SLSOLAR48)**: 12-station base + 3 SLM12-4800, 12–48.
  - SmartWire notes: factory 2-wire board, no slots, 3 paths; SL9696TW zones 97–98 for master valves / pump.
- **Where**: Controllers tab (Version, module list); Price sheet → Replace controller
- **Check**: SmartLine → SL1600 module list takes up to 3 modules; two SLM12-1600s show a warning.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 01c36cb

### Rain Bird controllers updated from Bradley's sheet
- **What**: Loaded "Rain Bird Irrigation Controllers and Modules" (Bradley, Dec 1):
  - New lines: **RC2** 4 / 6 / 8, **ARC8** 8, **TRU** 4 / 6 / 8, **Battery (ESP-9V / TBOS-BT / ESP-BAT-BT)** 1 / 2 / 4 / 6,
    **ESP-2WIRE** (2-wire, 50 built in, no modules). ST8 is 8-station only (ST8I-2.0 / ST8O-2.0).
  - **ESP-LXME2 / LXME2 Pro**: base module **BM2-LXME** gives stations 1–12, then 3 expansion slots of ESPLXMSM12
    (or ESPLXMSM8), up to 48. Pro adds the PSM-LXME2 smart module.
  - **Legacy LXME / LXMEF**: 4 module slots of ESPLXMSM12, ESPLXMSM8 or legacy **ESPLXMSM4**, 8–48.
  - **ESP-LXIVM**: faceplate **Upgrade to LXIVM Pro** (LXIVMPro front panel, 60 → 240 stations), priced on the Price
    sheet under Upgrade controller faceplate.
  - ESP-LXD note: the 50-station base is double-wide (2 mounts), up to 2 ESPLXDSM75 (125 / 200), 4 paths.
- **Where**: Controllers tab (product line, Version, module list, faceplate); Price sheet → Replace controller
- **Check**: Rain Bird → RC2 shows 4 / 6 / 8. LXME2 module list starts with BM2-LXME (12 stations) and 3 slots.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 5fc5a00

### Hunter controllers updated from Bradley's sheet
- **What**: Loaded "Hunter Irrigation Controllers and Modules" (Bradley, Dec 1):
  - New lines: **Pro-HC (PHC)** fixed 6 / 12 / 24, **HC (Hydrawise)** fixed 6 / 12, **ACC (legacy)**: conventional
    12–42 (2 factory A2M-600 + 5 bays), converted with ADM-99 (2-wire, 99), ACC-99D decoder (2-wire, 99).
  - **NODE** now has versions: NODE 1 / 2 / 4 / 6 and NODE-BT 1 / 2 / 4.
  - **Pro-C and HPC hybrid** use the **PC-DM** module: 4 base + 28 decoder stations = 32.
  - **PCM-900 / PCM-1600 need a PCM-300 in slot 1** (the module list warns if not). Legacy **PC-300** now takes
    PCM-300 / 900 / 1600 in 3 slots, up to 22.
  - **ACC2 conventional**: the 12-station base is the two factory A2M-600s (each can be marked failed), main deck 884200
    has no stations of its own. 9 bays × 6 = 54.
  - I-Core DUAL48M note: the slots after it can hold ICM-600s, still 48 total.
  - Replacement price sizes now follow the slot rules (e.g. ICC2 plastic 8–32 in 4s, then 38; MCC 8–48 in 8s, then
    54; Pro-C 4 / 7 / 10 / 13 / 16 / 23).
- **Where**: Controllers tab (product line, Version, module list); Price sheet → Replace controller
- **Check**: Hunter → Pro-HC shows 6 / 12 / 24. Pro-C with a PCM-900 and no PCM-300 shows the slot 1 warning.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 14f4495

### Controller replacement prices by brand, product line and stations
- **What**: Replace controller is now priced like faceplates: Standard → Brand → Product line → Station count
  (e.g. Hunter → X2 → 8-station). The most specific price you've set wins; blanks use the level above. The
  **Stations** list when picking the new controller now shows the sizes that line really comes in (X2: 4 / 6 / 8 / 14);
  modular lines show common sizes from their base up to their max.
- **Where**: Admin settings → Prices → Replace controller (installed); Controllers tab → Replace controller → new
  brand / product line / stations; Estimate
- **Fix (Dec 1)**: 2-wire and large controllers were missing their sizes. Now priced Brand → Line → **Version** →
  Stations, with sizes worked out from the base and the modules that fit: ACC2 decoder 75 / 150 / 225, ESP-LXD
  50 / 125 / 200, LXIVM 60, LXIVM Pro 240, MCC two-wire 54 / 108, SmartWire 48 / 96, ICC2 metal 8–54, etc. Replacing a
  controller asks the new one's **Version** when the line has several.
- **Fix 2 (Dec 1)**, from Bradley's earlier controller info: Tempus Pro / Outdoor is 4–16 with 4-station expansion
  modules (4 / 8 / 12 / 16; its controller card now also has a 4-station base, 3 module slots, max 16). Wireless (WVOM)
  and MCC hybrid versions get one price per version (wireless valves count toward the total, so no size list).
  SmartLink is left off the replacement prices (it's a cellular add-on, not a controller).
- **Check**: Set Hunter → X2 → 8-station to a price. On a job, Replace controller with a new Hunter X2 8-station:
  the estimate shows that price.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 272f12e, 82105a4, 0085884

### Isolation ball valve material
- **What**: When an isolation valve is a Ball valve, it asks **Material**: PVC, Brass or Stainless steel. Asked for the
  existing valve, the **New isolation valve** on Replace, and when installing one (install now also asks Type). The
  estimate reads e.g. "Replace isolation valve with brass ball valve, 1"" and the report lists the material.
  Prices per size and type on the Price sheet (Replace / Install isolation valve → PVC ball valve, Brass ball valve,
  Stainless steel ball valve, Gate valve, each with all 6 sizes); a blank one uses the standard price. (Fixed Dec 1:
  the type sections didn't show on the Price sheet at first.)
- **Where**: Mainline tab → Isolation valve; Estimate; Price sheet
- **Check**: Ball valve → Material shows. Replace with a brass ball valve: the estimate says "brass ball valve".
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 0525500, 3196d34

### Backflow test after work upstream of the backflow
- **What**: A backflow test is added to the estimate after work that opens the line on the plumbing side of the
  backflow, or on the backflow itself: mainline repair marked **Upstream of backflow** (new "Where is it?" question on
  each mainline repair), master valve upstream (relocate), isolation valve upstream marked Replace, installing an
  isolation valve, PRV work on the plumbing side, and backflow repair or replace. The line says why, e.g.
  "Backflow test — after mainline work upstream of the backflow". Only one test per mainline (none added twice if the
  test is already due).
- **Where**: Mainline tab → mainline repair → Where is it?; Estimate
- **Check**: Mainline repair → Upstream of backflow: the estimate gets a backflow test. Downstream: it doesn't.
- **Status**: Test after backflow repair / replace: **Works ✓** (Bradley, Dec 1). Upstream work: **Not checked yet**
- **Who**: Bradley
- **Code**: f3a32b4

### Flow at the meter: pick what's causing it
- **What**: When water flows at the meter with the system off, the mainline page now asks **What's causing it?**
  (pick all that apply): Mainline break, Master valve not closing. Only **Mainline break** adds a mainline leak
  repair. Master valve picks Replace on the master valve. A leaking zone valve is marked on the **Zones page**
  (Zone valve → **Passing water?** Yes, which picks Rebuild by itself; you can change it), since you only find it
  when you check the zones; the mainline box then lists those zones. Untouched: master valve if one is present;
  otherwise mainline break, unless a zone valve is marked passing. The report says what caused the flow. Before, a failed master valve also added a mainline repair
  that wasn't needed.
- **Where**: Mainline tab → the red "Flow at the meter with the system off" box; Estimate; Report
- **Check**: Master valve present + flow at the meter (irrigation side): no "Mainline leak repair" on the estimate,
  just "Replace master valve". Zone 1 → Zone valve → Passing water Yes: Rebuild is picked and the report names Zone 1.
- **Status**: Not checked yet
- **Who**: Bradley
- **Code**: 450984f, 674155b

### Replacements name the new unit and are priced by it
- **What**: Backflow replacement now reads "Replace DCVA backflow preventer with RPZ, 1"" (brand / model too when
  picked) and is priced as the new type. Before, it said "Replace DCVA backflow preventer" at the DCVA price, which read
  like a DCVA was going back in. Controller replacement with no new model picked now says "replaces Hunter Pro-C"
  instead of just the old model's name. PRV, isolation valve, master valve and zone valve already said "with …".
- **Where**: Estimate, Report, customer link, Status and Invoice (all use the same line)
- **Check**: DCVA marked Replace with the new type RPZ: the estimate line says "with RPZ" and shows your RPZ price.
- **Status**: **Works ✓** (Bradley, Dec 1: "Replace DCVA backflow preventer with Watts 009 / 909 RPZ", RPZ price)
- **Who**: Bradley · **Code**: see "Replacements name the new unit" commit, Dec 1

### Removing a controller no longer leaves duplicate zones
- **What**: Found in the Dec 1 status check. Removing a controller moved all its zones onto Controller A, so A ended up
  with two Zone 1s, two Zone 2s, and so on. Now zones with nothing recorded are removed with the controller; only zones
  with something recorded move to Controller A.
- **Where**: Controllers tab → Remove controller
- **Check**: Add Controller B with 4 zones, remove it: the Zones count drops by 4.
- **Status**: **Not checked yet** (passed Claude's test copy)
- **Who**: Bradley (status check) · **Code**: see "Removing a controller" commit, Dec 1

### 2-wire tree: valve boxes act as one stop
- **What**: Decoders marked *Same valve box* sit inside one oval. The box's three + bubbles sit centered under it,
  like a single decoder's, and branches and the next decoder come off the middle of the oval. Each decoder in the box
  still has its own color.
- **Where**: 2-Wire tab → Open 2-wire tree editor
- **Check**: Put 3 decoders in one box. Tap any of them: the + bubbles sit under the box's middle. Add a branch: it
  hangs under the box, not off the far end.
- **Status**: Oval: **Works ✓** (Bradley, Dec 1). Centered bubbles: **Not checked yet**
- **Who**: Bradley · **Code**: f9c3508, 8dfce10, 79ae7af

### 2-wire tree: one way of tapping
- **What**: The *Tap = change color* / *Tap = open* buttons are gone. First tap on a decoder opens it; tapping it again
  steps its color (good → shorted solenoid → shorted decoder → no communication → not checked).
- **Where**: 2-wire tree editor
- **Check**: Tap a decoder once: it opens and the color doesn't change. Tap again: it turns green.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: d2d44b0

### 2-wire tree: build with + bubbles
- **What**: Three + bubbles under the decoder you're on: branch left, next decoder, branch right. The controller has
  one + to start (zone 1), then a + to the left and right of its runs that steps further out each time. New decoders
  number themselves. Empty wire runs are removed. The *Leg from controller* buttons are gone.
- **Where**: 2-wire tree editor
- **Check**: New tree: one + under C. Tap it (zone 1). Bubbles appear under 1, and C shows a + left and right.
- **Status**: **Works ✓** (Bradley, Dec 1, from screenshots)
- **Who**: Bradley · **Code**: 2994e11, 2ffef78, 9f74bd2, 7413513, 49642c9, bf91e1e, d57e47e

### Controller page: no 2-wire box; movable camera button
- **What**: The *2-wire path* box on the controller page is gone (it's all on the 2-Wire tab). The 📷 button can be
  dragged anywhere and stays where you leave it; a tap still opens the camera.
- **Where**: Controllers tab; 📷 on Mainline, Controllers, 2-Wire and Zones
- **Check**: Drag the 📷 somewhere, change tabs and refresh: it stays put. Tap it: the camera opens.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 09529d3

### Training mode survives a refresh
- **What**: Pulling down to refresh keeps you in training, on the same practice job and tab. Exit training or signing
  out turns it off. Closing the tab also starts fresh.
- **Where**: Account menu → Training mode
- **Check**: In training, open a practice job and refresh: still orange, same job.
- **Status**: **Works ✓** (Bradley, Dec 1)
- **Who**: Bradley · **Code**: 074ca02

### Inventory: supplier codes that learn
- **What**: Each part keeps a code per supplier (Ewing, SiteOne, Horizon…) and the descriptions each supplier uses.
  A receipt line goes in by itself only when the code and description both match; otherwise it's marked *Check* for
  someone to sort, and the answer is remembered for next time.
- **Where**: Inventory → 📷 Scan receipt / file; a part's **Supplier codes** box
- **Check**: Import the Ewing file twice: the second time, lines match without sorting.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 307aa89

### Inventory: Ewing order file import
- **What**: Ewing's order history export goes straight into Inventory. Pick the stock orders (Shop / Stock / Truck are
  ticked for you), then **Add to stock**. Prices "per 100" become per piece. Orders already imported show
  *Already added*. **Add all products to my parts list** builds the parts list without changing counts.
- **Where**: Inventory → 📷 Scan receipt / file → pick the .csv
- **Check**: Import the Ewing file: 29 orders listed, 7 ticked.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: c75404f, 8d81c99

### Inventory: scan a receipt photo
- **What**: Photo or PDF of a supplier receipt is read by Claude (supplier, invoice #, lines, part numbers, quantities,
  costs) and shown for checking before it's added to stock.
- **Where**: Inventory → 📷 Scan receipt / file
- **Check**: Scan a real receipt: "Check the receipt" lists its lines.
- **Status**: Set up Dec 18 (Keith: read-receipt deployed, ANTHROPIC_API_KEY saved, uses the Max plan's monthly API
  credits). First scan read successfully Dec 18. Bradley to confirm the lines and matches look right.
- **Who**: Bradley · **Code**: c6b2056

### Inventory
- **What**: New Inventory tab: Shop and trucks, parts list with cost and low / restock levels, Receive, Move, Count,
  History. *Parts per repair* takes parts off the job's truck when work is marked Done. The Status tab shows parts
  used, parts cost and profit before labor. Low stock in the 🔔 bell; Restock list with Copy list.
- **Where**: Home → Inventory; job → Status tab → Parts used
- **Check**: Add a part, Receive 10 to Shop, Move 3 to Truck 1: Shop 7, Truck 1 3.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 2c80c08

---

## Nov 30, 2026

### Connect with Stripe
- **What**: Admin settings → Invoices & payments → Stripe → **Connect with Stripe**, like Zoho. Customer payments go
  straight to the connected Stripe account.
- **Where**: Admin settings → Invoices & payments
- **Check**: Tap Connect with Stripe, approve in Stripe: back in the app it says Connected.
- **Status**: **Waiting on setup**: Stripe platform account + Supabase steps (STRIPE-SETUP.md → "Stripe Connect setup")
- **Who**: Bradley · **Code**: 903156b

### Jobs list shows the invoice amount
- **What**: Once a job is invoiced, the Jobs list shows the invoice amount ("invoice") instead of the estimate total.
- **Where**: Home → Jobs
- **Check**: The declined test job shows $95.00 invoice, not $585.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: a8615a4

### Customer link refreshes when the report changes
- **What**: Any change to what the report shows makes a fresh customer link the next time you send it.
- **Where**: Estimate → Send to the customer
- **Check**: Change something, send again: the link's report has the change.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 63efc34

### No controller setup form
- **What**: New jobs open straight to the job. The Controllers tab starts with a blank Controller A card (brand,
  product line, zones). *+ Add another controller* adds another card. Fixed / Modular / 2-wire is only asked after the
  brand, and only when the product line doesn't decide it.
- **Where**: New job → Controllers tab
- **Check**: Create a job: no setup screen. Controllers tab: a blank card.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 7ae7849, b63d26b, 4e6e0d7, 08d6ad5

### Report photos no longer show "not available"
- **What**: Fixed photos showing "Photo not available on this device" on the Report tab.
- **Where**: Report tab
- **Check**: Photos show on the report.
- **Status**: **Works ✓** (Bradley, Nov 30)
- **Who**: Bradley · **Code**: 24e473e

### Map pins from the 2-wire tree and from repairs
- **What**: Recording a decoder saves your GPS and drops a zone valve pin (Z + zone) on the map; changing its zone
  renames the pin. Every repair logged on Zones / Mainline drops a red R pin. Needs the map's satellite view.
- **Where**: 2-wire tree; Zones and Mainline; Map tab
- **Check**: On a real property with the satellite view set: add a decoder with a zone, and a Z pin appears where you stand.
- **Status**: **Not checked yet** (location saving works; pins not yet seen on a real property)
- **Who**: Bradley · **Code**: f60eae8, b9f28a1, 9669404, 521db90

### 2-Wire page and "Build the 2-wire tree" price
- **What**: A 2-Wire tab between Controllers and Zones for 2-wire controllers: overcurrent, the tree, path drawing and
  the camera. A per-zone flat rate to locate valves / decoders and build the tree, Recommended until overcurrent is
  marked, then Urgent.
- **Where**: 2-Wire tab
- **Check**: A 2-wire controller shows the 2-Wire tab; the locate line is on the estimate.
- **Status**: **Works ✓** (Bradley, Nov 30, in use)
- **Who**: Bradley · **Code**: d6cf52f, 7e96320

### Photos: floating camera button
- **What**: No "Photo required" pop-up. A 📷 button on Mainline, Controllers, 2-Wire and Zones ties the photo to what
  you're on; it shows on that card and on the report.
- **Where**: Those tabs
- **Check**: Take a photo on a zone: it shows on the zone card and the report.
- **Status**: **Works ✓** (Bradley, Nov 30)
- **Who**: Bradley · **Code**: 91b30a2, 4235c0b

### Completed work: approved items only
- **What**: Status tab lists only what the customer approved, each Started / Not finished / Done. Once anything is
  Started or Done, the customer can't change their answer (locked groups included).
- **Where**: Job → Status tab
- **Check**: Decline one item in the customer view: it isn't listed.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: b290d8c

### Lock estimate items together
- **What**: Lock dependent repairs together; the customer accepts or declines them as a group.
- **Where**: Estimate → Locked items
- **Check**: Lock two items, open the customer view, accept one: both are accepted.
- **Status**: **Not checked yet** (customer link not yet tried)
- **Who**: Bradley · **Code**: 13d3a41

### Report shows controller programming
- **What**: Programs (start times, days, seasonal adjust, run times) always print under the controller.
- **Where**: Report tab
- **Check**: Fill in a program, issue a new revision: it's on the report and the customer link.
- **Status**: **Not checked yet** (Bradley's test link was older than this change)
- **Who**: Bradley · **Code**: 96cd9b5

### Mainline: water sources
- **What**: Mainline 1, 2… buttons like the Zones page; each water source has its own backflow. Pump / well has no
  meter questions. Water on?, Mainline looped? (shut off all sources). RPZ required for well, reclaimed, and looped
  mixed sources, with Replace with an RPZ selected automatically.
- **Where**: Mainline tab
- **Check**: Add a well source with a DCVA: flagged "code violation and health hazard" and Replace with RPZ picked.
- **Status**: RPZ rule: **Works ✓** (Bradley, Dec 1: Mainline 2 DCVA set to Replace with RPZ). Rest **Not checked yet**
- **Who**: Bradley · **Code**: 01efe0e, 5069180, c63471b

### Controller modules, base parts and faceplates
- **What**: Module lists show the real base / power parts per line (part numbers), slot numbers, stations per module
  and a no-room check. 2-wire controllers list their decoder modules. Faceplate section: working? → replace or upgrade
  (Pro-C → HPC, ICC2 → HCC). Prices per brand and model for modules and faceplates.
- **Where**: Controllers tab → Modules / Faceplate; Admin → Price sheet
- **Check**: Hunter ICC2 shows Power module 904600 + ICM-800 in slot 1.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 57e278b, 3a6e8e7, 7a3a7e8, 5db285f, 1a78912, 06ef088, a4e453e

### Controller lines and versions
- **What**: The product line sets the controller type and sizes. Lines added or detailed: Toro Tempus / Evolution /
  TMC; Rain Bird ESP-Me3, LXME2, LXIVM, ESP-LXD; Hunter Pro-C / HPC, ICC2 / HCC (incl. WVOM), ACC2, MCC, I-Core, NODE;
  Weathermatic; Irritrol; Orbit.
- **Where**: Controllers tab → Brand → Product line → Version
- **Check**: Pick Hunter → Pro-C: it asks the Version, not Fixed / Modular.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: b6046e9, 723e9e1, 3469efe, 442883f, 17478c7, fe19bd8, e3d9239, 6df2d28, 5662ac2,
  322874f, a839fe2, 01c96c4, 125f553, 4b6e400

### Zones and ohm readings
- **What**: Short ohm reading can be deferred to the zone (bad solenoid). Valves tied to one zone: run new wire or
  splitter module, plus feet of wire, on that zone. Zone valve Replace asks the new valve's size, brand and line.
- **Where**: Controllers → wire readings; Zones tab → valve
- **Check**: Mark a zone Short → Defer: no wire repair added; the zone shows the solenoid note.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 6668084, 106235d, 3c16cee

### Rain sensor, master valve and isolation valve
- **What**: Rain sensor not present / not working / bypassed: one Recommend toggle + wired or wireless. Master valve
  Install and Replace pick size, brand and line. Isolation valve Replace picks the new valve's size and type.
- **Where**: Controllers tab (rain sensor); Mainline tab (valves)
- **Check**: Rain sensor "Not working": Recommend is on, with Wired / Wireless.
- **Status**: Master valve: **Works ✓** (Bradley, Dec 1). Rain sensor and isolation valve: **Not checked yet**
- **Who**: Bradley · **Code**: f500f69, f3ad745, d4d94ae, f60ae92

---

## Nov 29, 2026

### Valve prices follow the audit
- **What**: Valve prices: standard by size, then brand, then product line (blank uses the level above).
- **Where**: Admin → Price sheet → Valves
- **Check**: Set a Hunter price for a 1" zone valve: a Hunter 1" replace uses it.
- **Status**: **Not checked yet**
- **Who**: Bradley · **Code**: 96ba294

### Zone and master valves: Size, Brand, Product line, Condition
- **What**: No valve type question; the flat rate comes from size / brand.
- **Where**: Zones tab → valve; Mainline → master valve
- **Status**: **Not checked yet**
- **Who**: Keith · **Code**: 5c02022

### Master valve failure from meter flow
- **What**: Flow at the meter (irrigation side) with a master valve present marks it failed and selects Replace.
- **Where**: Mainline tab
- **Status**: **Works ✓** (Bradley, Dec 1)
- **Who**: Keith · **Code**: 51a8342

### Master valve position wording; typing fix
- **What**: Master valve position says Upstream / Downstream of backflow preventer. Typing no longer kicks you out
  of text boxes.
- **Where**: Mainline tab
- **Status**: Master valve wording: **Works ✓** (Bradley, Dec 1). Typing fix: **Not checked yet**
- **Who**: Keith · **Code**: 3afd6fb

### Handover to Bradley
- **What**: Project guide for Claude (CLAUDE.md), and the database step to make Bradley chief admin. Backup of the app
  before Bradley's changes: branch `backup/2026-11-29`.
- **Who**: Keith · **Code**: 2869b2f, 783691a, ab9b258, 0f0f60f, 77b2716, 56c3a95, 06009c5
