# Knight Frank Global Investment Portal (prototype) 

A working prototype of a global real estate investment portal for institutional
investors, built for Knight Frank's AI Intern Technical Challenge.
Primary device: desktop. Tablet and mobile should also work.

UK records are real Knight Frank brochure data (October 2024); all other regions are fictional
sample data. The footer and the property detail page must label each record by its
`isSampleData` and `source`.

This is a prototype, not a production system. Prioritise intelligently, do not
over-engineer, and cut scope before quality.

## Current status (checked against the code, 2026-12-21)

Built:
- Public welcome page at `/welcome`, always shown before the login.
- Demo login and `/login/verify` (simulated authenticator code), protected routes, persisted session.
- Unofficial prototype notices on every page, added after Google Safe Browsing flagged the live site
  as phishing (2026-12-28). Never remove or soften them, and never add a field that takes a password.
- Region gateway with 8 photo tiles, counts and yield ranges computed from the data.
- Region dashboard: Region and Country dropdowns, asset class tabs with counts, filter rail and
  mobile sheet, removable chips, Sort, Show More, URL-driven state.
- Property cards (open the detail page in the same tab).
- Property detail with the sticky action panel and three simulated modals (memorandum, NDA, contact).
- Rule-based assistant: query parser, answer engine, 2000ms thinking pause, understood chips,
  zero-result recovery, compare table, compact and expanded chat layout, keyboard-following phone sheet.
- Polish pass: motion tokens, control states, icon audit, card, tile, menu, sheet and modal motion.
- Favourites (proof of concept, browser only): a heart on the property page, the header link with
  the saved count, and a `/favourites` page listing saved properties from every region (Remove per
  card, Clear All), shared between tabs and kept across refreshes.
- Compare page (complete on the `preview` branch, not on `main` yet): up to 3 properties side by side,
  two at a time on phones, with Add Property, Show Differences Only and a printable Download
  Comparison.

Not built: recently viewed, recommended for you, map view, follow-up suggestion chips in assistant
replies, admin back-office. Data: only the UK has real records and photos (48); the other 47 are fictional, 6 to 8 per region, so every region has every asset class. Their photos
are chosen by asset class and may be shared between records, but not within one region.

Account menu: Profile, Settings and Dark Mode are non-functional prototype placeholders (they
look like items and do nothing); only Log Out works.

Favourites: saved property ids live in localStorage (key `favourites`, version 1, newest first);
there is no server and no account, so they belong to the browser and Log Out keeps them. The
heart is a black outline, filled red (fill and stroke) when saved; its name is fixed ("Save To
Favourites") and `aria-pressed` carries the state. Saved ids no longer in the data are skipped and
pruned.

Images: region tile photos are WebP in `public/images/regions`; UK property photos are `.jpg` in
`public/images/properties`; of the 47 fictional records, 46 use stock photos named `stock-*.jpg` and
Dubai Creek Residential has its own file (all 1600px wide at most, under 300 KB), assigned by record
name in the `STOCK_PHOTOS` table in
`scripts/generate-properties.ts` (never in `properties.json`). Their alt text names the photo type
only. The placeholder stays as the fallback for any record without a photo.
Every image needs a row in `docs/image-credits.md`; the stock photo credits are still to be filled in.

## Stack
- React + Vite + TypeScript (strict mode)
- Tailwind CSS + shadcn/ui, lucide-react for icons
- React Router (client-side routing)
- Zustand for app state. The session, favourites and compare stores are persisted to localStorage
  (keys `session`, `favourites` and `compare`); the favourites and compare stores also listen for
  the browser `storage` event and rehydrate, so every open tab stays in sync. The compare store
  holds at most 3 property ids (`COMPARE_LIMIT` in `src/lib/compareList.ts`), oldest first; a fourth
  is refused, and Log Out keeps the list. The assistant store is in memory
  only. The recently viewed store does not exist yet (planned).
- Static JSON dataset at `src/data/properties.json`, filtered client-side
- No backend and no paid APIs. The AI assistant is a rule-based natural-language parser that runs in the browser
- Hosting: Netlify (static). `public/_redirects` contains `/* /index.html 200`
- No secrets or API keys anywhere in the project

## Product principles
- The user is a sophisticated investor. They screen by numbers first: yield, net income, price, tenure.
- Feel: premium, calm, institutional. The opposite of a consumer property portal.
- Clean, sophisticated, visual, concise, intuitive, international, branded.
- Never cluttered, technical-looking or text-heavy. No promo badges, no urgency language.
- Frictionless navigation: the user can change region, country, asset class and filters
  from any listings page without going back to the home page.

## Brand (source: Knight Frank 2019 Quick Reference Brand Guide)
Official colours. Define them once in `src/styles/tokens.css` and map them into the
Tailwind theme. Never hard-code colours in components.

- `--kf-red`: #D50032 (Pantone 199 C, RGB 213/0/50)
- `--black`: #000000
- `--white`: #FFFFFF
- Knight Frank green (#064F50, Pantone 7476 C) is in the brand guide but is deliberately NOT used
  in this prototype, by client decision. Do not reintroduce it.
- Structural colour: `--primary` #000000, with `--primary-hover` #2B2B2B.
- Derived warm neutrals (NOT in the guide, chosen for UI only; replace if Knight Frank supplies a
  full palette): `--ink` #1A1A1A, `--muted` #6B6560 (warm grey), `--border` #E2DDD5 (stone),
  `--border-strong` #CFC8BD (input and select borders), `--surface` #F5F2ED (ivory panels).

How colour is used:
- Black (`primary`) is the structural colour: the greeting bar under the header, primary buttons,
  key figures, active states and focus outlines. White text on black.
- Red is an accent, never a surface. Do NOT use solid red backgrounds, large red blocks or red
  buttons. Allowed uses:
  - the Knight Frank logo (always red on white; the white version is kept only for dark
    photography, if ever needed)
  - the red full stop on the tagline and in occasional headings (max 3 red full stops per page)
  - highlighting a word or phrase in a sub-heading or quote
  - the Knight Frank name inside copy (sparingly)
  - advisor / staff names (always red)
  - rare emphasis such as a "Confidential" tag
  - the Log Out item in the account menu (red text on white or ivory, never on black). Its pressed
    state turns the text ink, because red on the stone pressed background is only 4.0:1
  - the saved state of the favourites heart and the Remove button on the Favourites page (red text
    and a thin red border on white or ivory, never on black). Remove's pressed state turns the text
    ink, for the same contrast reason as Log Out
  - the sparkle icon on the AI Assistant bar and the animated sparkle in the assistant's Thinking
    bubble (on ivory, never on black)
- Never put red text on black (poor contrast). Red text on white is fine.
- One narrow exception, form messages only (the verify error and Forgot Password): a very pale red
  tint (`--error-surface`) with dark red text (`--error-ink`), a thin red border and an alert icon.
  Not for any other surface, button or state.
- No gradients. No bright success or error colours; use muted tones (form errors: see the exception above).

Typography:
- Official fonts: Suisse Int'l (sans, primary for digital) and Romain Headline (serif, for
  commercial work; use it when a serif is needed digitally). Domaine Display is for
  residential only, so do NOT use it. Both official fonts are licensed and are not available
  on Google Fonts.
- Stand-ins until fonts are supplied: Inter for Suisse Int'l, and Playfair Display for
  Romain Headline (high-contrast display serif). Use the serif sparingly: page titles and
  large figures only. Everything else is sans.
- Always reference fonts through `--font-sans` and `--font-serif` in tokens.css so the real
  fonts can be swapped in with one change.
- Numbers use tabular figures (`font-variant-numeric: tabular-nums`).

Logo and tagline:
- Use the supplied logo files in `public/brand/`. The red logo goes on white, including the
  header. The white logo is kept in the repo only for dark photography, if ever needed. Do not
  redraw or recolour the logo or its device.
- If no logo file is present yet, use a plain text wordmark as a placeholder and mark it with a
  `TODO: replace with official logo` comment.
- Clear space around the logo: at least 2/3 of the brandmark's height on every side.
- Tagline: "Connecting people & property, perfectly." followed by a RED round full stop.
- Vision line, usable on the login page: "Partnership. Integrity. Prosperity."

Style rules:
- Generous white space, disciplined grid, SQUARE corners everywhere (border-radius 0, per the brand
  guide), thin borders, no shadows, no gradients.
- Header is white with the red logo, ink text and a thin bottom border. Its items are Regions,
  Favourites, Compare and Account, always on one row; Favourites and Compare always show their count
  (0 included). Below 640px they are icon only (44px targets). Below it, a full-width
  black greeting bar ("Hi, {name}") with white text appears on every signed-in page. Never red
  text on black; anything focusable on black gets a white focus outline.
- Photography does the visual work. Cards lead with metrics, not marketing text.
- One primary button per view. Everything else is secondary or text-only.
- One exception to the no-shadow rule: a faint red glow on the AI Assistant bar only (tokens in tokens.css). Nowhere else.
- Icons: lucide-react only, stroke 1.5 set once by `LucideProvider` in `main.tsx`; never a per-icon
  `strokeWidth`. Sizes: 16px inline, 20px lead icons (header, assistant sparkle, region arrow),
  32px page emblem.
- Tap targets: 44px minimum on phones and tablets (below 1024px), including the Sort select and
  the Filters button.

### Motion and states

- Calm and short. Durations, easings, slide distance, stagger step and zoom live once in
  `tokens.css` as `--motion-*` variables, mapped into the Tailwind theme. Components never hold a
  raw duration or easing. Reduced motion sets them to 0 in that one place, so all motion is instant.
- Animate only opacity, transform and colour, never layout.
- Things animate in; closing is instant. Menus slide in from the side they open towards, the filter
  sheet from the right, modals rise in over a fading backdrop (when one modal hands over to another
  the backdrop stays as it is). Only three animations loop: the assistant bar glow, the Thinking
  sparkle and the photo pulse on property cards. All three stop under reduced motion
  (`animation: none`, not a 0ms loop).
- The photo pulse: while a card's photo loads (region pages and Favourites only), a stone layer behind
  it fades in and out over the ivory (`--motion-pulse`), after a short wait (`--motion-pulse-delay`)
  so quick loads never flicker. `FadeInImage` draws it through its optional `loadingLayer` prop and
  removes it when the photo loads or fails; the card keeps no loading state of its own. The other
  places that use `FadeInImage`, and the ivory blocks shown while data loads, stay still.
- One playful exception: the snowflake button at the right of the greeting bar plays one short
  snowfall (`--motion-snow`, grey flakes, about 5 seconds, never loops). Presses while it is snowing
  are ignored, clicks pass through the flakes, and button and snow are hidden under reduced motion.
- Cards rise in with a stagger (`--motion-stagger`, counted from 0 within each page of 12)
  whenever they mount: first load, region, tab, filter, sort, assistant search, Show More and Back.
  A card that stays in the results stays mounted (keyed by property id) and never replays. The
  entrance plays once per element and the element drops its own animation class on its own
  `animationend` (guarded by `event.target === event.currentTarget`), because moving an element
  (sorting) restarts a CSS animation. Region tiles do the same on every visit. The property page
  reveals in four stagger steps (title, hero and figures, action panel, lower sections).
- Never animate or transform the sticky wrapper or anything above it (a transform there breaks
  sticky); animate the panel inside it.
- Hover is additive only (Tailwind's `hover:` applies only on devices that can hover; touch has no
  hover). Pressed is one step darker, by colour only.

## Copy and formatting rules (from the brand guide)
- Headings and labels use Title Case, never UPPERCASE (no `text-transform: uppercase`).
- Never abbreviate Knight Frank to "KF" in any user-facing text. (Internal code, file names and
  property IDs may use `kf`, but never display them.)
- Area units are "sqm", lowercase, with a space after the number: "58,000 sqm". Never "m2" or "m²".
- Phone numbers use the international format with no (0): "+971 4 123 4567".
- Web addresses are lowercase with no "www" and no capitalised names: "knightfrank.com".
- Use British English spelling (Knight Frank is a UK-headquartered firm).
- Regions display through `regionLabel` (`src/lib/regionLabel.ts`): the region "UK" is shown as
  "United Kingdom" everywhere a person reads it (tile, title, Region dropdown, results line,
  assistant replies and chips, footer). The data value, the `/region/uk` slug, property ids and the
  parser's synonyms ("UK", "U.K.", "Britain") stay as they are.

## Screens (core scope)
0. Welcome (`/welcome`, public): says what the site is before anyone sees a login form. A heading, one
   paragraph and one button, "Continue to Demo". Never add a Knight Frank logo, tagline, vision line or
   any field here, and show every visitor the same page (no bot or user agent checks). The browser tab
   icon (`public/tab-icon.svg`) is neutral on every page: never base it on the Knight Frank logo.
1. Demo Login: branded, with the demo username and password shown as text in boxes that look like
   fields (`DemoDetail`), never as real fields, so nobody can type real details. Forgot Password only
   says, in the form message banner, that resets are not available. Tagline and vision line at the foot. A second step at
   `/login/verify` asks for the simulated 6-digit code, which is shown on the page and typed into six
   boxes (`CodeInput`, autofill off), with loading and error states. Both steps share one layout (`UnofficialNotice` across the top, cover photo,
   logo, tagline, vision line); only the middle changes. A refresh on either step returns
   to `/welcome`. Signed-in pages say "Unofficial prototype, not a Knight Frank website" in the greeting
   bar, and so does the printed comparison.
2. Region landing (gateway): header, greeting, 8 square region tiles (Asia, Australia, Europe, UK,
   USA, Africa, Middle East, Rest of the World) each with an image, opportunity count and yield
   range. No AI assistant here. The goal is investment OPPORTUNITIES, not existing holdings.
3. Region dashboard (listings), top to bottom: white header with the red logo and the black
   greeting bar; a "Back to Regions" link (always `/regions`, never browser history, because each
   filter change is a history entry; `PageBackLink`, shared with the property page); region title
   with Region and Country dropdowns (the UK country dropdown lists England and Scotland); asset class TABS with counts (All Assets, Industrial Logistics & Data
   Centres, Retail, Offices, Hotels, Mixed Use, Other); the AI assistant (the conversation box once
   a question is asked, then the search bar, then a small "AI Assistant" caption saying it is
   simulated; see screen 5); left filter rail; results line
   with the opportunity count (for example "3 Opportunities in UK, Offices") and a Sort dropdown;
   3-column card grid (2 on tablet, 1 on mobile; filters become a sheet on mobile); "Showing 12
   of 48" with a Show More button that adds 12 each time. Keep it simple: no featured strip, map
   or recommendations in the core build.
   - There is NO summary strip (no opportunities / average yield / total asking value bar). The
     count lives only in the results line and in the tab counts.
   - Tab counts show the count per asset class with all OTHER active filters applied (the class
     itself is excluded).
   - Filter rail: Asking Price, Yield, Tenure, Minimum Net Income, Size (sqm), Clear All.
     Numeric filters are min/max boxes with an Apply button; nothing changes until Apply. Each
     applied filter appears as a removable chip above the results; chips appear only when
     filters are applied. A minimum-yield filter hides records whose yield is null.
     Asking Price and Minimum Net Income are entered in USD millions (boxes labelled "USD m"),
     because they filter on `askingPriceUSD` and `netIncomeUSD`.
   - Sort options: Highest Yield (default), Price Low to High, Price High to Low, Net Income, Size.
   - Hearts live on the property page only, never on the cards.
4. Property detail: hero image, key metrics strip, summary, highlights, advisor (name in red),
   sticky action panel (Download Investment Memorandum, Request Access / Sign NDA, Speak to
   Knight Frank) with simple mock modals. The favourite heart (44px; black outline, red when
   saved) sits beside the title, with the Compare button next to it; below 640px both take their own
   row under the city and country line. The Compare button (44px, white, thin border, never red or solid black) has
   three states: "Compare" adds the property, "Added to Compare" (check icon) removes it, also when
   the list is full, and "Compare Is Full" is a link to `/compare`. Its words change, so it has no
   `aria-pressed`. Opened from Favourites, the back link reads "Back to Favourites";
   opened from Compare, "Back to Compare" (`backLink` trusts only `/region/...` paths and exactly
   `/favourites` or `/compare`).
5. AI assistant: a full-width AI search bar on the dashboard only, not on the gateway. There is
   no floating button and no slide-over panel. Details are in the "AI assistant" section below.
6. Favourites (`/favourites`, protected): "Favourites" heading, "N Saved Opportunities across all
   regions" with a Clear All text button (no confirmation), the shared card grid with every saved
   card (no Show More), newest first, and a Remove button (red text, thin red border) in each
   card's footer on this page only (focus then moves to the heading). Loading, empty ("No Favourites Yet" with Browse Regions)
   and error states. The header Favourites link shows the count (0 included) and is the current
   page here.
7. Compare (`/compare`, protected): one real table, a column per property, in three sections
   (Returns, Income Security, The Property). The rules are pure, in `src/lib/comparison.ts`; the page
   only draws them. The assistant's own compare table is separate.
   - Tags are facts (Highest, Lowest, Longest, Largest), never advice. The tagged cell's bar is
     black, the others stone; a bar is the figure divided by the largest in the row. Price Per sqm and
     Occupancy have a tag but no bar.
   - Only stated figures are ranked, and at least two are needed. A tie for the lead, judged on the
     text shown, gets no tag.
   - Net Income is ranked only when every stated figure has the same `incomeBasis`.
   - Tenure shows "N years remaining" unless the tenure note already gives that number.
   - The names row is sticky, so nothing around it may have a transform, an animation or an `overflow`.
   - The X removes a property and moves focus to the heading. One property shows an explanation, not
     a table.
   - Add Property (secondary) opens a modal of the favourites not yet compared, newest first. When the
     list is full it is disabled, with a visible note. It is the only control with 0 or 1 property.
   - Show Differences Only hides rows where every property shows the same text, notes included, and
     says how many. Page state only: not in the URL or the store.
   - Download Comparison (the primary button) opens the browser's print window; no file is generated.
     Print styles use the `paper:` variant in `index.css`, which applies only while the comparison
     table is on the page, so other pages print as before. A4 portrait, no header or controls.
   - Below 768px `ComparisonPhoneTable` shows two properties. With 3, each name is a native select;
     picking the one in the other column swaps them. The pair rule is `src/lib/shownPair.ts`; the pair
     is page state only. Tags, bars and Show Differences Only compare just those two, but the printed
     page always holds every property.
   - The phone table is a real table laid out with CSS grid, so its ARIA roles are written out: keep
     them. Only the names are sticky there.
   - The full table and the phone table are both in the page and CSS shows one, never `useMediaQuery`:
     paper is narrower than 768px but needs the full table, with its photos already loaded.

Build order (steps 1 to 6 are finished, and the property detail page is built too): 1 docs,
2 filter engine and data (netIncomeUSD), 3 dashboard shell and cards, 4 filter rail and chips,
5 query parser, 6 assistant UI.

Design reference: the Claude Design canvas "Knight Frank region landing", boards "Region
Dashboard", "Assistant Layout: Compact Desktop", "Expanded Desktop", "Try Asking Opens Upward",
"Phone Compact" and "Phone Expanded". The Option A, B, C, Assistant 1, 2 and 3, and Chat 1 and 2
boards are superseded.
Use the brand tokens in this file, not the mockup's placeholder fonts. Placeholder text such as
"[Investor Name]" becomes a demo investor name.

Stretch (future work, in this order): favourites (done, browser-only proof of concept), compare
(done, as a page), recently viewed, recommended for you, map view. Admin back-office is NOT built;
describe it in the tech note.

## Data and domain rules
- Types live in `src/types/`. Property fields: id, name, region, country, area, city, coordinates,
  assetClass, subType, sizeSqm, sizeNote, netIncome, incomeBasis, yieldPct, askingPrice, currency,
  askingPriceUSD, priceType, tenure, tenureNote, leaseYearsRemaining, occupancyPct, waultYears,
  tenants, vacant, summary, highlights, images, advisor, confidential, isSampleData, source,
  sourceNotes. Also netIncomeUSD (nullable), see below.
- UK source data is `scripts/data/uk-properties.json`. Never edit it by hand. Change the generator
  and run `npm run data:generate`, which writes `src/data/properties.json`.
- Nullable figures: sizeSqm, netIncome, netIncomeUSD, yieldPct, askingPrice, askingPriceUSD,
  leaseYearsRemaining, occupancyPct, waultYears. `null` means "not stated", never zero. Skip nulls
  in averages, totals and ranges, and never invent a value for them.
- `priceType` is `asking`, `guide` or `on-application` (no price stated).
- `incomeBasis` says what the income figure is (e.g. "Passing rent"). Real listings often quote rent
  before costs, so show the basis beside the income.
- `source` is the brochure document, page and section, or null for fictional records.
  `sourceNotes` are internal data-quality remarks. They live only in
  `scripts/data/uk-properties.json` and ship empty in `src/data/properties.json`.
- UK `country` is "England" or "Scotland"; the region is "UK".
- Advisors are fictional on every record, including real UK listings, and must be labelled so.
- Asset classes: Industrial, Logistics & Data Centres; Retail; Offices; Hotels; Mixed Use; Other.
  "All" is a UI filter, not a data value. Only one asset class can be filtered at a time.
- Display prices and net income in USD with a "USD" prefix ("USD 13.6m", `formatUSD`): cards,
  Favourites, the compare table and the assistant's answers. The property and Compare pages lead with
  USD and show the local figure as a muted line under it ("Local price: AED 445m", "Local income: £421k";
  nothing extra for USD records). Amounts a user types are echoed as typed. A null USD figure shows
  "Not stated", never the local one.
- Filter and sort price on `askingPriceUSD` and net income on `netIncomeUSD` so cross-currency
  comparisons are consistent. `netIncomeUSD` is generated in the data generator with the same
  exchange rates as `askingPriceUSD`, and is null when `netIncome` is null. Format with
  `Intl.NumberFormat`.
- Yield is net initial yield in percent, e.g. 6.6. Net income is annual, stored in local currency.
- Confidential properties show the same figures as the cards with a Confidential tag; the access flow is a simulated NDA request that confirms 'Access requested' and does not hide anything.

## Navigation and state
- The region lives in the path (`/region/:slug`). Country, asset class, filters, sort and search
  text live in URL query params, so switching is instant, shareable and survives refresh and
  back/forward.
- URL params (`filtersFromSearchParams` / `filtersToSearchParams` in `src/lib/filters.ts`):
  `country`, `city`, `class` (tab slug), `minPrice` / `maxPrice` and `minIncome` (USD millions),
  `minYield` / `maxYield`, `minSize` / `maxSize`, `tenure` (comma list), `incomeProducing=1`,
  `sort` (omitted when it is the default) and `limit`. `city` (exact name, case-insensitive),
  `incomeProducing` (stated net income above zero) and `limit` (top N after sorting) come from the
  assistant, not the rail; they show as page chips, Apply keeps them and Clear All removes them.
- Zustand holds only things that are not in the URL: session, favourites, compare list,
  recently viewed (planned), and the assistant thread and its expanded state (in memory only).
  Favourites and the compare list are the investor's own lists, not the state of a view, so they
  are not in the URL; the Favourites page has no filters or sort.
- `WelcomeGate` wraps both login steps: not signed in and `hasSeenWelcome` false goes to `/welcome`.
  The flag is in the session store, in memory only, never saved. Continue to Demo sets it, and so does
  Log Out, so Log Out always goes to `/login`. `ProtectedRoute` still redirects to `/login`; the page
  first asked for travels in the route state (`from`) through every step.
- Routes: `/welcome`, `/login`, `/login/verify`, `/regions`, `/region/:slug`, `/property/:id`, `/favourites`,
  `/compare` (protected). Every page sets its tab title with `usePageTitle` (`src/lib/usePageTitle.ts`), as
  "`<Page>` | Unofficial Prototype": the region label on the dashboard, the property name on the property
  page ("Property" until it is known).
- The persistent top bar appears on all authenticated pages. Changing a selector must
  never lose the other active filters unless they no longer apply.

## AI assistant
- The assistant is a rule-based proof of concept, not a live LLM. There is no paid API and no
  backend. Be honest about this in the UI copy and in the tech note: it simulates conversational
  search against the sample dataset.
- `src/lib/queryParser.ts` turns a user question into a structured filter object (region, country,
  city, assetClass, min/max price, min/max yield, tenure include/exclude, min income, size,
  sort, limit, intent: search | compare). It never invents properties.
- The parser must handle: synonyms (logistics / warehouse / industrial; hotel / hospitality),
  region, country and city names, number formats ("€50m", "AED 500 million", "$1.2bn", "6.5%"),
  comparators (above, over, below, under, at least, between X and Y), exclusions ("excluding
  leasehold", "freehold only"), ranking ("three highest-yielding", "top 5 by income"), and
  "compare" requests.
- The parser's output is the same filter object the filter UI uses. The filter is applied by the
  pure functions in `src/lib/filters.ts`. Filtering logic lives only there. Do not duplicate it.
- The parser is designed behind a single function `parseQuery(text): ParsedQuery`. This is the
  seam where a real LLM call could replace it later without touching the UI.
- The assistant must show what it understood as removable chips so the user can correct it, and
  must reply with one short sentence ("Showing 6 freehold logistics assets in Europe with yield
  above 6%").
- If it cannot parse a query, it says so plainly, leaves the cards unchanged, keeps any parts it
  did understand, and offers 3 example queries. It must never fail silently or return a random
  result.
- UI: a full-width AI search bar on the dashboard only (not the gateway), with a small
  "AI Assistant" caption below it saying it is simulated. Chat-app order: conversation, bar, caption.
  - Focusing the empty bar opens a "Try Asking" dropdown listing the four example queries below,
    each tagged with what it does, plus a note that the assistant is simulated and not a live
    language model. Compact, it opens downward over the cards; expanded (bar pinned at the
    bottom), it opens upward over the conversation. The direction follows the expanded state.
  - Submitting a search or compare filters the dashboard immediately through the URL (the same
    filter object the filter rail uses). Results always appear as cards on the dashboard, never
    inside the chat. A question (ranking, average, total, count or lookup) is answered in the
    thread and leaves the cards and URL unchanged; a sentence that is not fully understood changes
    nothing.
  - Thinking pause: the question shows at once, then a "Thinking" bubble (polite live region, with a red
    animated sparkle that is still under reduced motion) for a fixed 2000ms, then the reply. The reply is worked out when the pause
    ends, against the screen at that moment, and the cards and URL change with it, never before. While
    thinking, only "start again" is accepted (it cancels the pending reply); leaving the page cancels it.
  - Bounds are inclusive: "above 6%" and "below AED 500 million" include 6% and AED 500 million,
    and replies say so ("yielding 6% and above").
  - Questions look at the whole region (the one named, else the one on screen) unless they say
    "these" or "shown", in which case they use the results on screen.
  - Lease length in answers and in the compare table is WAULT (weighted average unexpired lease
    term), shown in years with the label "Average lease length remaining".
  - Messages are square bubbles: the user's in black on the right, replies on ivory on the left.
    Only the latest reply's chips and buttons can be used; older ones are a record.
  - A response box sits above the bar; it appears with the first question (a pending one counts)
    and the bar moves down with it. Compact: fixed height of 360px (measured so one exchange,
    including the longest brief query, fits without scrolling at desktop widths; on phones the thread
    scrolls inside the box, and on a 390px phone the longest exchange scrolls by about 169px), with a header
    holding "Conversation", the question count, Start Again and a bordered Expand button. The thread
    scrolls inside it, newest message at the bottom, auto-scrolling unless the user has scrolled
    up. Expanded: the assistant covers the cards from under the tabs (where the box starts) to the
    bottom of the screen; the conversation fills it and the bar and caption are pinned at the
    bottom. The header, greeting bar, title and tabs stay visible. Collapse and Esc close it. The
    page itself never grows.
    - The dashboard sets `overflow-anchor: none`, so when the box appears on a scrolled page the
      browser does not scroll to hold the bar still and push the box off screen.
    - The Expand button has `aria-expanded` and reads Collapse when open. Collapsing (button,
      Esc or Show Results) returns focus to it. If the Try Asking dropdown is open, Esc closes
      only the dropdown.
    - While expanded, page scroll is locked (the scroll position is kept), and the covered
      content is `inert` but stays mounted, so the cards keep updating from the URL.
    - A reply that changed the cards shows a "Show Results" text button while expanded; it
      collapses the box.
    - Expanded, below 1024px, the whole assistant (conversation, bar and caption) becomes a fixed
      sheet under the header, with the bar and caption pinned at the bottom. The sheet is sized to
      the visible area (`window.visualViewport`), so with the on-screen keyboard open the bar sits
      just above it; the upward Try Asking menu is capped to the room above the bar and scrolls
      inside. Compact, it stays in the page. Tap targets are 44px in both; below 1024px the Expand
      button is icon only (44px), with its label kept for screen readers. Below 640px the
      conversation header uses smaller gaps and shows the question count as a number only (the
      word stays for screen readers), so it fits one row on a 360px phone.
    - Compact, below 1024px: the box is 360px but never taller than 100dvh minus 8rem, so the box
      and the bar and caption under it stay on screen. When a question starts, the page scrolls the
      assistant to the top of the screen,
      but only below 1024px, only when not expanded, only if it is not already within 24px of the
      top, and never when the reply lands. Instant scroll with reduced motion.
  - Each reply is one short sentence plus removable "understood" chips and follow-up suggestion
    chips. (Known gap: follow-up chips are not built yet, decision pending; the reply chips that
    exist are the understood chips and the zero-result recovery.) A compare question returns a side-by-side table inside the thread: one column per
    property, rows Yield, Net Income (with its basis), Asking Price, Size, Tenure and Lease;
    "Not stated" for nulls; a "Confidential" tag by the name. Ranking and lookup
    questions ("which has the longest lease?") are answered in the thread from the data.
  - Cross-region questions navigate to `/region/<slug>` with the filters in the URL. Zero results
    offer a recovery ("Remove the yield filter to see 9").
  - The thread is held in memory only (not persisted, not in the URL) and clears on refresh.
    There is no separate History dropdown; the thread is the history.
- Unit-test the parser with the four example queries below plus at least 15 variations.
- Example queries that must work:
  - "Show me all logistics assets in Europe yielding above 6.5%."
  - "What hotels are available in the Middle East below AED 500 million?"
  - "Compare the three highest-yielding office assets in the UK."
  - "Show me income-producing logistics investments in Europe between €50m and €150m, above 6%, excluding leasehold."

## Code conventions
- One component per file, PascalCase. Hooks start with `use`. No `any`.
- Keep components small. Prefer plain, conventional React patterns over clever ones.
- Folder layout: `src/components`, `src/pages`, `src/lib`, `src/store`, `src/types`, `src/data`, `src/styles`.
- Every page and data-driven component has loading, empty and error states.
- Accessibility basics: semantic HTML, visible focus, sufficient contrast, alt text on images.
- Responsive: desktop first, then tablet and mobile.
- Comments explain why, not what. Keep them short.

## How to work with me
I am new to React and must be able to explain every part of this code in a live Q&A.
- Build in vertical slices. Before each slice, state the plan in 5 bullets and wait for a go-ahead
  if it changes the architecture.
- After each slice, give a plain-language explanation: what each new file does, how data
  flows, and one thing I should be ready to explain.
- Do not add features beyond the current slice.
- Commit after each working slice with a clear message (`feat: listings page with filters`).
- Append an entry to `docs/build-log.md` after each slice: date, what was built, tools or
  model used, approximate time. This feeds the submission (hours, tools, where AI was used).
- If something fails twice, stop and explain the root cause rather than trying a third patch.
- If a requirement is ambiguous, ask one short question instead of guessing.

### Working rules for Claude Code

- Create and edit files only with Edit/Write, including scratch scripts. No shell heredocs, `cat`,
  `sed`, `awk`, `python` or `node -e` that write files.
- No installs.
- Stage files by name only (never `git add -A` or `git add .`). Plain `git commit -m`, commit
  locally, never push, never amend.
- Do not search outside the project folder and the session scratchpad (no `find /`).
- If a check fails twice, stop and explain the root cause.
- Lint must be clean, with no suppression comments. One component per file, no `any`.
- Add a `docs/build-log.md` entry with time "[fill in]" after each slice.
- Finish each slice with a plain-language explanation and "one thing I should be ready to explain
  in the live Q&A", and say which model, effort and mode to use next.

## Deployment (Netlify, static site)
- The app deploys as a static Vite site on Netlify from the repo root. Build command
  `npm run build`, publish directory `dist`.
- `index.html` holds the Google Search Console verification tag, and
  `public/google0766ddb401d87a82.html` is the matching file: keep both. `robots.txt` lets Googlebot in
  so Google can review the site; the noindex header and tag keep it out of search results.
- Include `public/_redirects` with `/* /index.html 200` so deep links and refreshes work.
- `.nvmrc` pins Node 26, the same major version used locally, so Netlify builds match.
  `netlify.toml` exists and sets the cache headers.
- Use lowercase, hyphenated filenames for images, data and assets. macOS ignores filename
  case but Netlify's Linux build does not, so mismatched case breaks the live site.
- Never commit `node_modules`, `dist` or `.env`. Keep the default Vite `.gitignore`.
- The repo already contains `CLAUDE.md` and `readme.md`. `docs/` and `public/brand/` (with a
  `.gitkeep`) are created during setup. When scaffolding, never overwrite or delete existing
  files. Vite's template `README.md` must not replace `readme.md` (macOS ignores filename case).

## Commands
- `npm run dev` start locally
- `npm run build` production build (runs `tsc -b` first)
- `npm run preview` serve the production build locally
- `npm run lint` lint
- `npm test` run the parser and filter unit tests
- `npm run data:generate` regenerate `src/data/properties.json`

## Not building (document in the tech note)
Production authentication, real multi-factor authentication (the authenticator code step is
simulated with a public demo code), real IM/NDA signing, back-office admin, real payments,
real-time data, multi-user accounts, and a live LLM-powered assistant (the assistant is
rule-based; a real LLM would plug in behind `parseQuery`). Login uses demo credentials only.
