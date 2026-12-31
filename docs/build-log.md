# Build Log

One entry per slice. Hours and tools feed the submission.

Entry format:

```
## YYYY-MM-DD: Slice N, Title
- Built: what was added
- Tools / model: tools and the model actually used for the slice
- Approximate time: [fill in]
```

## 2026-12-17: Slice 1, Setup and Tokens
- Built: Vite, React and TypeScript (strict) project; Tailwind 4 with brand tokens in `src/styles/tokens.css` (square corners, no shadows, no default colours); Inter and Playfair Display bundled as stand-in fonts; a square shadcn-style `Button`; Netlify files (`_redirects`, `.nvmrc` 26, `netlify.toml`); `docs/` and `public/brand/`; CLAUDE.md and `readme.md` corrections.
- Tools / model: Claude Code, Claude Opus 5.5 (plan) and Claude Sonnet 5.5 (build)
- Approximate time: [fill in]

## 2026-12-17: Slice 2, Data and Types
- Built: `Property` types; region list with slugs; fixed exchange rates; generator script with 36 fictional properties (`npm run data:generate`) that calculates price from income and yield; `computeRegionStats`; a minimal `useProperties` hook; 14 tests covering counts, price and USD consistency and the example-query guarantees (4+ UK offices, UAE hotels below and above AED 500m, 2+ freehold and 1+ leasehold European logistics at EUR 50m to 150m above 6%).
- Fix: advisor emails for three-word names (e.g. "Mei Lin Tan") contained a space; the generator now replaces every space, and a test checks all emails.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Slice 3, Login
- Built: demo investor constant; persisted Zustand session store (flag only, no password); `ProtectedRoute` with return-to-page; routes for `/login`, `/regions` and `/region/:slug` (stubs); split-screen login page with loading state, aria-live error, associated labels, autocomplete attributes and a demo credentials note; `Logo` (text placeholder), `Tagline`, `Input` and `Label` components. Checked in Chrome at 1440, 800 and 390px.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Slice 4, Region Gateway
- Built: `AppLayout` with green `Header` (white wordmark, Regions, inactive Favourites, Account menu with Log Out) and `Footer` (tagline and sample-data note); `RegionTile`; `ImagePlaceholder`; `RegionsPage` with greeting, title and 8 tiles whose counts and yield ranges are computed from the data, plus loading, empty and error states; `formatYield` with a test. Checked in Chrome at 1440, 800 and 390px (4, 2 and 1 columns) and against the design canvas.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Gateway fits the window on desktop
- Built: a `fit` variant (1000px wide and 700px tall or more) that makes the gateway fill the window with two equal tile rows (minimum 200px), a flexible image area ready for `object-cover` photos, a one-line title and tighter spacing; tile names scale with tile width so none wrap. Checked at 1440x900, 1920x1080, 1280x720, 800x900 and 390x844.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Real UK dataset and nullable schema
- Built: 48 real UK listings from a Knight Frank brochure (October 2024) with photos, replacing the 6 fictional UK records (78 properties in total; the other 30 are unchanged and fictional); nullable figures plus new fields such as `priceType`, `incomeBasis` and `source`; the generator merges both sets and adds fictional advisors; `summarise` skips missing figures; tests split into fictional and real rules (27 in total); CLAUDE.md, `readme.md` and the footer wording corrected. Gateway rechecked in Chrome at five window sizes.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-17: Header and button icons
- Built: a small `IconLabel` component (icon plus label that becomes screen-reader-only below 640px); icons on the header Regions, Favourites and Account controls and the Log Out menu item, with 44px touch targets and `title` tooltips on mobile; white focus outlines on the green header (the default green one was invisible there); login spinner set to the same line weight. Checked in Chrome at five window sizes, including the accessibility tree and keyboard focus.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Brand logo, favicon and photography
- Built: real logos (red SVG on the login page, white PNG on the green header) in `Logo.tsx`, sized by height only; favicon and page title; login cover photo; region photos on the gateway tiles with the placeholder as fallback if a file fails to load; 8 region photos resized with `sips` to 1200px wide (144 to 385 KB each, from 0.9 to 4 MB); a test that every region has an image file with exact filename case; `docs/image-credits.md`. Fixed a stretched login logo found in the Chrome check. Checked at five window sizes.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Login cover banner on small screens
- Built: the login cover photo now shows as a flat banner above the logo and form below 1024px (160px tall on phones, 220px from 640px), and stays the left half of the page from 1024px up. It is one image element, so it is fetched once at every size. Checked in Chrome at six window sizes, including the wrong-password error at 390px.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Simulated authenticator code step
- Built: a second sign-in step at `/login/verify` asking for a hardcoded demo code (shown on both screens and labelled as simulated); a `passwordPassed` session flag that is never saved, so a refresh mid-flow returns to `/login`; pure `isPasswordCorrect`, `isCodeCorrect` and `digitsOnly` checks; a shared `AuthLayout` route so the cover photo, logo and footer stay mounted between the steps; code field that strips non-digits when typing and pasting; 13 new tests (44 in total); CLAUDE.md and `readme.md` updated. Checked the whole flow in Chrome at 1440x900 and 390x844. Found and fixed a bug where "Back To Login" forgot the page the user was heading to.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-17: Authenticator code boxes and icon
- Built: a `CodeInput` component that draws six boxes over one real, invisible input (typing, paste, autofill and the numeric keypad work as before; the caret is always kept at the end); the next box to fill gets a 2px green border, which doubles as the keyboard focus indicator; a muted ink border after a wrong code; a 32px green `ShieldCheck` above the verify heading. Checked in Chrome at 1440x900 and 390x844, and the full sign-in flow script still passes.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-18: Theme change: black and warm neutrals replace green
- Built: by client decision, black replaces Knight Frank green as the structural colour and the neutrals move to warm greys, stone and ivory (`tokens.css`, mapped into Tailwind as `primary`, `primary-hover`, `border-strong` and so on); a white header with the red logo, an "Account" menu label and black focus outlines; a new black `GreetingBar` on every signed-in page, so the gateway intro no longer repeats the greeting; buttons, links, tiles, code boxes, placeholders and the login layout restyled; CLAUDE.md, `readme.md` and image credits updated. No green remains in the source or the built CSS. Checked in Chrome at 1440x900 and 390x844.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-19: Region photos optimised for slow connections
- Built: the 8 region photos are now 800px wide WebP files (`public/images/regions/<slug>.webp`) in place of the 1200px JPEGs, so the gateway's images drop from about 1,886 KB to about 373 KB (largest file 86 KB); `regions.ts` and its test point at `.webp`; the old JPEGs were removed with `git rm`; `RegionTile` images decode asynchronously; `netlify.toml` gains cache headers (`/assets/*` for one year and immutable, because Vite hashes those file names; `/images/*` for one week and not immutable, because those names are not hashed). In Chrome, all 8 images load as `image/webp` (about 375 KB transferred in total with the cache off) at 1440x900 and 390x844, with no console errors, and the gateway still fits at 1440x900. The cache headers can only be verified on Netlify after deploy. The login cover was left as it was.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-19: New SVG favicon
- Built: the browser tab icon is now `public/favicon.svg` (supplied as `KF_favi.svg`, used unedited; checked it is a plain SVG with a viewBox and no script) instead of the JPEG; `index.html` points at it with `type="image/svg+xml"`; the old `favicon.jpg` was removed; image credits updated. Not tested or built, by request; to be checked visually.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 0: docs
- Built: CLAUDE.md updated for the final region dashboard and assistant design, with no code changes. The dashboard no longer has a summary strip (the count lives in the results line and tab counts); it gains the AI search bar, a results line, Sort options, min/max filters with Apply and removable chips, and "Show More" in steps of 12. The assistant is now a full-width search bar with a "Try Asking" dropdown and a compact or expanded conversation box (thread in memory only), replacing the floating button and slide-over panel. Data rules gain a nullable `netIncomeUSD`. Added a build order and the design-board references.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 1: netIncomeUSD and filter engine
- Built: a nullable `netIncomeUSD` on every property, computed in the data generator with the same fixed rates and rounding as `askingPriceUSD` (null on the 10 records with no stated income; the regenerated JSON differs only by that field). A new `src/lib/filters.ts`, the only place that filters and sorts: the `PropertyFilters` object (price and income in USD millions, inclusive bounds, an active bound excludes "not stated"), five sorts with nulls last and ties by name, asset class tabs with slugs and per-tab counts that ignore the selected class, region and country helpers, and lossless reading and writing of URL query params that ignores invalid values. 35 new tests (79 in total). No UI yet.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 2: region dashboard shell and cards
- Built: `/region/:slug` now shows the real dashboard (the placeholder page was removed). Region title with Region and Country dropdowns, seven asset class tabs with counts, a results line with the Sort select, a responsive card grid (3, 2 or 1 columns), "Showing N of M" with Show More in steps of 12, and loading, error, empty and unknown-region states. Cards lead with yield, net income (with its basis), asking or guide price, size and tenure, and show "Not stated" for nulls and "On Application" for unpriced records. `format.ts` gains `formatMoney` and `formatSize`; `dashboardUrl.ts` rewrites the filter params in a query string while keeping any other param. No filter rail, AI bar, favourites or detail page yet. Checked in Chrome at 1440x900, 1024x768 and 390x844: no horizontal scroll, 3/3/1 columns, UK shows "Showing 12 of 48" then 24, Offices shows 12 results and count 12, Durr HQ first, England 43 and Scotland 5, reload and back/forward keep the URL state, UK to Europe keeps class and sort, unknown slug shows "Region Not Found", all 12 UK images on screen load, fictional cards show the placeholder, no failed requests and no console errors. 85 tests pass.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 2b: page container and compact cards
- Built: `formatMoney` now shows whole thousands for the k unit (£633k, £478k) and rolls 999,500 up to £1m. A new `PageContainer` (centred, max 1760px, owns the px-6 md:px-20 padding) holds the content of the Header, GreetingBar, Footer, gateway and dashboard, while backgrounds and borders still run edge to edge. Dashboard grid is 1, 2, 3 or 4 columns (from 640, 1360 and 1760px) and the loading skeleton shares it; cards use p-5 down to p-4 with tighter gaps. Checked in Chrome: 4 columns at 2560 and 1760 (card 382px), 3 at 1440 (411px), 2 at 1024 (420px), 1 at 390 (342px), no horizontal scroll or clipped cards; at 2560 the logo, greeting text, title, first card and footer text all start at x=480; the gateway at 1440x900 still fits (tiles 239px high, no vertical scroll) and at 2560x1300 shows 4 columns; Jellicoe House shows £633k; no console errors. Card width at 2560 is 382px, not about 420px, because the 1760px cap less 160px padding and three 24px gaps leaves 1600px for four cards. 86 tests pass.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 3: filter rail, chips and mobile sheet
- Built: a 260px filter rail (Asking Price, Yield, Tenure, Minimum Net Income, Size, Clear All, one Apply button) beside the results from 1024px, and the same form in a native `<dialog>` sheet below 1024px, opened from a "Filters" button (with a count) in the toolbar. Nothing changes until Apply or Enter; typed values live in component state and the form is re-keyed by the query string so Back, chips and Clear All re-sync it. Bad boxes show "Enter a number" or "Minimum is above maximum" and Apply does nothing. Removable chips (and a muted note for numeric filters) sit above the results. `filterForm.ts` (parse and validate) and `filterChips.ts` (chip labels, remove, clear) are pure and tested; `filters.ts` is unchanged. 104 tests pass. Checked in Chrome: cards are 309px wide in 4 columns at 2560 and 1760, 313px in 3 columns at 1440, 274px in 2 columns at 1024, 342px in 1 column at 390, with no horizontal scroll or clipping; UK yield min 6 does nothing until Apply, then 48 becomes 33 results (tabs 33, 2, 11, 10, 4, 1, 5) and the chip removes it; price 2 to 5 plus Freehold in Offices gives 2 results; Clear All keeps ?class and ?sort; Back restores boxes and chips; invalid input leaves the URL alone; the mobile sheet opens, Apply closes it, Esc and Close work; no console errors.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 4a: query parser
- Built: the logic half of the AI assistant, with no UI yet. `parseQuery(text, context)` in `src/lib/queryParser.ts` is the single seam a real LLM could replace. It turns a sentence into the same `PropertyFilters` object the filter rail uses, plus intent (search, compare, reset), mode (replace or refine), the target region, understood chips and the words it did not understand. `filters.ts` gains `city`, `incomeProducing` and `limit` (with URL params `city`, `incomeProducing=1` and `limit`; old URLs read as before; tab counts are capped by the limit). New modules: `currency.ts` (fixed rates, the generator's rounding, so €150m is exactly USD 162m), `vocabulary.ts` (countries, cities and names built from the loaded data, plus asset class and region synonyms), `quantities.ts` (money formats, %, sqm, comparators, ranges, number words) and `understoodChips.ts` (Title Case chips, converted prices shown both ways, chip removal). Anything left over that is not a known filler word makes the result ok: false, keeping what was understood; lowercase "us" never means the USA. Questions, answers, reply sentences and zero-result recovery are slice 4b. 235 tests pass (131 new), including the four brief queries asserted in full.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 4b: answer engine
- Built: the parser now recognises questions:
  - ranking (highest or lowest yield, cheapest, largest, smallest, longest or shortest lease from WAULT, leasehold term);
  - count ("how many");
  - average and total (yield, asking price, net income, size, WAULT);
  - "tell me about <name>", matched case-insensitively, with candidates when the name is ambiguous.

  Each question carries its own filters and a scope: the whole region, unless it says "these", "shown" or similar, in which case it uses the results on screen. "Compare these" refines the filters on screen.

  New `assistantAnswers.ts`:
  - answers from the data, skipping nulls and saying how many records a figure covers ("7.7%, across 37 of 48 with a stated yield");
  - keeps money in local currency when the set shares one currency, and uses USD otherwise;
  - returns compare rows as raw values, with WAULT as the lease column;
  - gives confidential properties the limited view.

  New `assistantReply.ts`:
  - one-sentence search replies built from `applyFilters` counts;
  - zero-result recovery that recounts with each filter removed ("Remove the yield filter to see 1");
  - a plain failure reply with three of the four brief queries.

  Descriptor words (prime, modern, large and so on) are now filler. 307 tests pass (72 new). Still no UI; slice 5 wires this into the dashboard.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 5a: assistant search bar and conversation
- Built: the assistant's UI on the region dashboard (never the gateway), under the asset class tabs.
  - A full-width search bar labelled "AI Assistant" ("Simulated. Ask in plain English.") with a black Ask button, now the only primary button on the dashboard. The rail's Apply is secondary there and stays primary inside the mobile filter sheet.
  - Focusing the empty bar opens a "Try Asking" dropdown with the four brief queries, each tagged (Search, Opens the Middle East, Compare), plus a note that the assistant is simulated. Esc, a click outside or tabbing away closes it.
  - A 240px conversation box: "Conversation", the question count and Start Again; user messages in black on the right, replies on ivory on the left; it scrolls inside, auto-scrolls unless the user has scrolled up, and always jumps to a new answer the user has just asked for. `role="log"` with `aria-live="polite"`.
  - `runTurn` (pure, tested) calls `parseQuery` and `buildReply` and returns the reply plus an action: apply filters to the URL (navigating if the region changed), reset, or nothing (questions and sentences that were not understood). `useAssistant` carries out the action; the cards update through the existing URL pipeline. The parser and the answer engine are unchanged.
  - The thread lives in a small Zustand store with no persistence: it survives region changes and clears on refresh.
  - Only the latest reply's chips are removable, and only when that reply changed the filters; the Region chip never is (the region lives in the path). Zero-result recovery buttons remove the same filter as the matching chip.
  - The page chip row now shows City, Income-Producing Only and Top N, and the results line reads "Top 3 Opportunities" when a limit applies. Apply keeps the assistant's city, income-producing and limit; Clear All removes them but keeps country, class and sort (`withRailValues`, `clearRailFilters`).
- Checks: lint, build and 328 tests (21 new) pass. Headless Chrome via a CDP script (33 of 33 checks): the four brief queries (two of them cross-region, the compare via the dropdown), the cheapest hotel in Asia answered in the thread with the cards and URL unchanged, "show me castles in Europe" (cards unchanged, Region: Europe chip, 3 examples), a zero-result query and its recovery button, removing a chip on the latest reply, Apply keeping a city, Clear All, Start Again (button and typed), refresh clearing the thread, auto-scroll, the 240px box, no horizontal scroll and bubble widths within 360px and 640px at 2560, 1440, 1024 and 390, and no console errors.
- Not built yet (5b and later): Expand, the compare table, property links, follow-up suggestion chips.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 5b: expandable conversation and compare table
- Built:
  - **Taller compact box.** Measured in headless Chrome at 1440 and 2560 wide. Typical exchanges (brief queries 1 and 2, a question, a refinement, a count) need 230 to 250px. Brief query 4 (a four-line question with six chips) needs 358px. The box is now 360px, so every brief search fits without scrolling. Compare, examples and recovery replies may scroll.
  - **Expand and Collapse.** The button (icon plus word) sits in the conversation header and has `aria-expanded`.
    - On desktop the conversation becomes a layer from just under the search bar to the bottom of the window. Its slot keeps the compact height in the page, so nothing moves and the page does not grow.
    - Below 1024px the whole assistant (caption, bar and conversation) becomes a fixed sheet under the header, with 44px tap targets throughout. The conversation header wraps its buttons as a group on phones.
    - While expanded, page scroll is locked with `overflow: hidden`, which keeps the scroll position. `scrollbar-gutter: stable` stops the width shifting.
    - The covered content is `inert` but stays mounted, so the cards keep updating from the URL.
    - Esc closes the Try Asking dropdown first (the bar stops that Esc from reaching the collapse listener), and otherwise collapses.
    - Collapse, Esc and Show Results all return focus to the Expand button.
    - The layer's height is measured before paint (`useCoveringLayer`) and rounded down, so it never passes the window edge.
  - **Show Results.** A text button on the latest reply that changed the cards, shown only while expanded. It collapses the box.
  - **Compare table in the thread.**
    - `runTurn` now carries the compare rows that `answerQuestion` already produced, as `AssistantMessage.rows`. Ranking questions stay as text. The parser and `answerQuestion` are unchanged.
    - It is a real `<table>` with an sr-only caption and `scope` on every header.
    - One column per property: name, a red Confidential tag where it applies, and city and country muted.
    - Rows: Yield, Net Income with its basis, Asking Price (On Application and guide price handled), Size, Tenure, and Lease (WAULT in years, "Average lease length remaining").
    - Null shows "Not stated". The text of each cell comes from the pure `compareTable.ts` and is unit-tested.
    - The table scrolls sideways inside its bubble on narrow screens.
  - **Small shared changes.** `formatYears` moved to `format.ts` (the answer text is unchanged). The `Button` props now accept a ref, which React 19 passes as an ordinary prop.
  - **CLAUDE.md** brought in line: USD m rail units, the URL params including `city`, `incomeProducing` and `limit`, one asset class at a time, and the assistant's bubbles, question-versus-search behaviour, inclusive bounds, question scope, WAULT, the 360px box and the expanded behaviour.
- Checks: lint, build and 338 tests (10 new) pass. Headless Chrome via a CDP script passed 36 of 36 checks:
  - the 360px box fits brief query 4 at 1440 and 2560;
  - brief query 3 shows 3 columns and a Lease row;
  - the UK hotels compare shows "Not stated" for the two hotels with no size, and no zeros;
  - Expand covers from the bar to the window bottom, with the cards still mounted and inert;
  - scrollY is unchanged (120 to 120) across expand and collapse;
  - Collapse, Esc and Show Results return focus to Expand, and Esc with the dropdown open closes only the dropdown;
  - a search while expanded changes the URL and the cards underneath (12 to 11);
  - no Show Results on a question;
  - no horizontal page scroll at 2560, 1440, 1024 and 390;
  - at 390 the sheet starts under the header, every button has a 44px target, and the table scrolls inside its bubble;
  - Start Again while expanded unlocks the page;
  - no console errors.
- **Fixed during the check.** A minimum-height clamp pushed the layer 5px below the window at 1024 × 768, where only 355px is free under the bar. The clamp was removed: the layer now always ends at the window edge.
- Not built yet: property links, the detail page, "which one do you mean" buttons, follow-up suggestion chips.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-19: Slice 6: property detail page
- Built:
  - **Route.** `/property/:id`, inside the same login protection and frame (header, greeting bar, footer) as the dashboard. It has loading, error and "Property Not Found" states; the last links back to the regions page.
  - **Cards link to it, in a new tab.**
    - The card name is a link, with hidden "(opens in a new tab)" text for screen readers.
    - The image links to the same address but is out of the tab order and hidden from screen readers, so each card has one announced link.
    - Both links use `target="_blank"` and `rel="noopener noreferrer"`.
    - The login is saved in localStorage, so the new tab is already signed in.
  - **Back to Results uses a `from` query parameter, not router state.** Router state does not carry over to a new tab, so the card puts the dashboard address in the URL: `/property/uk-012?from=%2Fregion%2Fuk%3Fclass%3Doffices`. `backHref` uses `from` only if it starts with `/region/`, does not start with `//` and contains no `://`. That stops a crafted link sending the investor to another site. Otherwise (missing, empty, or anything else) it falls back to `/region/<the property's region>`.
  - **Hero image, not a gallery.** Every record has at most one photo, so the page shows `images[0]` or the "Image Not Available" placeholder. The `images` array is unchanged, so more photos could be supported later. CLAUDE.md now says "hero image".
  - **Key figures.**
    - Always shown: Yield, Net Income with its basis, Asking Price, Size and Tenure.
    - Asking Price is in local currency, with the USD equivalent, a "Guide price" note where it applies, and "On Application" where no price is given.
    - Size uses the size note when there is no floor area. Tenure shows its note.
    - A second row shows Leasehold Term Remaining, Occupancy and WAULT, each only where stated.
    - Null figures show "Not stated".
    - The text comes from the pure, unit-tested `src/lib/propertyDetail.ts`, which reuses `format.ts`.
  - **Sections.** Summary, Highlights, Tenancy (the semicolon list split into items), Advisor (name in red, phone and email, "Fictional advisor for demonstration") and About This Data (brochure or sample data, with the source for real records; `sourceNotes` are never shown).
  - **Action panel.** A sticky, bordered panel on desktop; below 1024px it comes after the figures. Three mock modals share one `Modal` component built on native `<dialog>`.
    - The memorandum modal offers Request Access and produces no file.
    - The NDA modal has a summary, an "I have read and agree" checkbox, and Confirm. Confirm shows "Access Requested. Simulated for this prototype.", and the panel then shows "Access requested". This state is in memory only.
    - The contact modal has the advisor's name in red, a message box and Send.
    - One primary button: Download on normal records, Request Access on confidential ones. Speak to Knight Frank is a text button. Esc and Close return focus to the button that opened the flow.
  - **CLAUDE.md**: the Confidential rule now says confidential records show the same figures with a tag, and that the access request is simulated and hides nothing.
- Checks: lint, build and 362 tests (24 new) pass. Headless Chrome via a CDP script passed 54 of 54 checks:
  - the demo login;
  - card links: same address, encoded `from`, `target="_blank"`, `rel`, hidden text, and the image link hidden;
  - a fresh tab in the same profile opens the property signed in, and Back to Results lands on `/region/uk?class=offices&minYield=6`;
  - the UK hero image and its alt text, the 8-tenant list, the source label, and the red advisor name;
  - the fictional placeholder and its sample-data label;
  - uk-007 shows "Not stated" and "On Application", with no zeros;
  - the eu-006 Confidential tag, button order and figures;
  - the guide-price note and the size note;
  - `//`, `https://` and empty `from` values fall back;
  - "Property Not Found";
  - all three modals open, close with Esc and return focus;
  - memorandum to access handover;
  - the access confirmation and the panel status;
  - the contact send;
  - no horizontal page scroll at 2560, 1440, 1024 and 390, the sticky panel on desktop, the panel order and 44px targets at 390;
  - no console errors.
- Not built (by decision): a gallery or thumbnails, a file download, a limited view for confidential records, favourites, compare as a page, recently viewed, map view.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Tweak 1: assistant thinking delay
- What was built: a fixed 2000 ms "Thinking" pause before every assistant reply.
  - **Flow.** The question appears at once. An ivory "Thinking" bubble with three pulsing square dots follows. After 2000 ms the reply lands, and the cards and URL change in the same step.
    - The pause covers searches, compares, questions and "could not understand" replies. A typed "start again" resets straight away and cancels a pending reply.
    - Fixed rather than random: the pause is a simulation, so a fixed value is honest, predictable and exact in tests.
  - **Worked out when it lands.** `useAssistant` calls the pure `runTurn` when the timer fires, reading the latest screen state from a ref. So a tab, Apply or chip change made during the pause is kept, and the reply always matches the cards. `runTurn` and `parseQuery` are unchanged.
  - **Timer.** The new `src/lib/delayedTurn.ts` (`createDelayedTurn`, `THINKING_MS`) is plain TypeScript with no React, so it is unit-tested with fake timers. Start Again (button or typed) and leaving the dashboard cancel it, so no stale reply can land.
  - **Store.** `pending` is the question waiting for its reply. `addExchange` and `clear` both reset it, and the rule "question and reply are added together" is unchanged. The pending question is rendered with the id it will keep, so screen readers do not hear it twice.
  - **While thinking:**
    - the input stays usable (focus kept) and typed text is kept;
    - submit is ignored except for "start again";
    - Ask has `aria-disabled` and is described by the caption "Thinking. You can ask again in a moment.";
    - Try Asking stays closed;
    - older replies' chips and buttons are only a record;
    - Expand, Collapse and Esc work as usual.
  - **Accessibility.** The bubble is announced through the conversation's existing polite live region. With reduced motion the dots are hidden and the static word stays, with the same delay.
  - **CLAUDE.md:** one paragraph in the AI assistant section describes the pause.
- Checks:
  - lint and build pass, and all tests pass (10 new: 7 for the delayed turn with fake timers, 3 for the store); no existing test changed;
  - headless Chrome via a CDP script passed 35 of 35 checks: the timing at 1.5 s and 2 s, a second submit ignored, typed and button Start Again with no stale reply, a tab click kept by a late follow-up, Expand and Esc during thinking, leaving the page, reduced motion, 390 wide, and no console errors.
- Noted, not changed: at 390 x 844 the compact conversation box already reaches below the fold, so on a phone the bubble and the reply start partly off screen until the user scrolls or expands. This was already the case before this tweak.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Tweak 2: tinted error banners on login
- What was built: the wrong-credentials and wrong-code messages on `/login` and `/login/verify` now share one `FormError` component.
  - **Look.** A very pale red tint, dark red text, a lucide `AlertCircle` icon (decorative, `aria-hidden`), a thin 1px `--kf-red` border, square corners and no shadow. Before, they were ivory with ink text.
  - **Tokens.** `--error-surface: #fcf0f3` and `--error-ink: #9b0025` in `tokens.css`, mapped in the Tailwind theme as `error-surface` and `error-ink`. No colours are hard-coded.
  - **Contrast (WCAG 2.x):**
    - dark red text on the tint: 7.81:1 (AA needs 4.5:1, and it also passes AAA);
    - the red border on the tint: 4.88:1 (non-text elements need 3:1).
  - **Announcement.** The error now lives in an always-present `role="alert"` region. Before, it sat in a polite `role="status"` region. The inputs' `aria-describedby` still points at it. On `/login` the Forgot Password notice keeps its own polite status region.
  - **CLAUDE.md:** one narrow exception, for form error messages only (tint, dark red text, thin red border, icon). The "no bright error colours" line points to it. No other colour rule changed.
- Checks:
  - tests, lint and build pass; this is pure presentation with no new logic, so no new unit tests;
  - headless Chrome passed 21 of 21 checks:
    - both pages: the alert region is present before an error;
    - the banner appears on a wrong password and on a wrong code;
    - computed tint, text colour, 1px red border, 0 radius, no shadow;
    - the icon is decorative and dark red;
    - `aria-describedby` still points at the alert, and the reset notice stays polite;
    - no horizontal scroll at 390;
    - no console errors.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Experiment dropped: moving red line on the assistant bar
- Tried a short red dash (then two longer, thicker ones) travelling round the search bar's border, as an SVG rect stroke. Dropped by decision before anything was pushed, and reverted with `git revert` (commits `8c200ca` and `bc0dc00` stay in the history). Replaced by a faint pulsing glow.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Faint pulsing red glow on the assistant bar
- What was built: a faint red halo round the search bar (the bar only, not the conversation box) that fades slowly between a weaker and a stronger glow, endlessly.
  - **Technique:** a separate decorative layer (`AssistantGlow`) exactly the size of the bar, with a red `box-shadow`, whose **opacity** is animated. Opacity changes are composited by the browser without repainting, so it is smoother than animating `box-shadow`, and just as simple. The layer is `aria-hidden` with `pointer-events: none`, sits before the form, and the form is `relative`, so the form and its focus outline paint on top of it. The caption above is `relative z-10`, so the glow never tints the text.
  - **Colour:** the shadow uses `--kf-red` itself and the faintness comes from the layer's opacity, so nothing is hard-coded and no `color-mix` is needed.
  - **Values (tokens.css):** colour `var(--kf-red)`, blur `14px`, spread `2px` (one extra token, so the halo is not too thin at its edge), min opacity `0.35`, max opacity `0.7`, lap `4.5s`, ease-in-out, endless. A blurred edge shows only about 42% of the layer's opacity, so measured against white, 1px outside the bar, it is **14.9% red at its weakest and 29.8% at its peak**, falling to about 5% at 8px and about 1% at 14px.
  - **Reduced motion:** no animation, a steady middle strength (opacity 0.525, about 22% red next to the bar).
  - **Brand rule:** the glow is a deliberate exception to "no shadows". CLAUDE.md gets one line under Style rules: a faint red glow on the AI Assistant bar only. No other rule changed.
- Checks:
  - tests, lint and build pass; presentation only, so no new unit tests;
  - headless Chrome passed 47 of 47 checks at 1440, at 390 and in the 390 expanded sheet, with the pulse paused at its weakest and strongest points and real screenshot pixels read inside the page;
  - one defect found and fixed on the way: the form was not positioned (the revert had removed `relative`), so the glow painted over the focus outline and tinted it dark red. Putting `relative` back on the form fixed it, and the outline now measures pure black on top of the glow.
- Not checked: how the glow looks in Safari and on the iPhone (colour, softness and the opacity animation). Still a manual check.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Red sparkle icon on the assistant bar
- What changed: the magnifying glass inside the AI Assistant search bar is now the lucide-react `Sparkle` icon, in `text-kf-red`.
  - **Same box as before:** `size-5 shrink-0`, `aria-hidden`, outline style (no fill, no gradient), same position and spacing.
  - **Source:** the icon comes from the installed lucide-react package (it exports `Sparkle`). No external artwork or file was added, by decision.
  - **Scope:** the bar only. The four example rows in the Try Asking menu keep their `Search` icon.
  - **CLAUDE.md:** one new item in the allowed uses of red: "the sparkle icon on the AI Assistant bar". No other rule changed.
  - **Contrast:** red `#d50032` on white is 5.42:1 (non-text needs 3:1).
- Checks:
  - tests, lint and build pass; presentation only, so no new unit tests;
  - headless Chrome passed 28 of 28 checks at 1440 and at 390: the Sparkle class, the red token colour, 20 by 20px, 21px from the bar's edge with a 12px gap, centred, the focus outline, caption and Ask button unchanged, the four menu rows still on `Search`, and typing and submit working through to the filtered URL and a reply;
  - a screenshot was checked by eye;
  - no console errors.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Try Asking examples on iPhone Safari
- Problem: on iPhone Safari, tapping an example in the Try Asking menu did nothing. On desktop it worked.
- Cause (found in the code, not yet confirmed on a real iPhone): iOS Safari does not give focus to a tapped button. The tap therefore blurs the input with no related target, the bar's `onBlur` closes the menu, React removes the example buttons, and the click has nothing left to land on. The outside-click `mousedown` listener is not involved: a tap inside the menu is inside the bar's box.
- Fix:
  - `TryAskingMenu` stops the menu taking focus when pressed (`preventDefault` on `onMouseDown` on the menu container), so the input never blurs and the menu stays until the click lands.
  - `AssistantBar` blurs the input after an example is picked. Without this the focus would now stay in the input and the phone keyboard would stay open over the reply; before, focus dropped when the button vanished.
  - Unchanged: Esc closes only the dropdown and returns focus to the input, Tabbing out closes it, a click outside closes it, and the dropdown stays closed while thinking.
- Known gap, left out by decision: a tap on a blank part of the page may not close the menu on iOS, because iOS only fires mouse events for clickable elements. Switching that listener to `pointerdown` would fix it.
- Checks:
  - tests, lint and build pass; no unit test (a browser focus behaviour);
  - headless Chrome, 14 checks at 390x844 and at 1440x900, all pass on the new code. A simulated iOS tap (mousedown, then the input blurs only if the mousedown was not cancelled, then click) fails on the old code (the button is gone before the click) and passes on the new code;
  - **not verified:** real iOS Safari. Headless Chrome focuses buttons on click, so it cannot reproduce the missing focus. Needs a manual test on an iPhone after deploy.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Compact conversation box fits small phones
- Problem: below 1024px the compact box (360px) is in the page, under the header, filters and tabs. On a 390x844 phone it ended 89px below the screen, and on 390x664 (about an iPhone with Safari's toolbars) 269px below, so a reply started partly off screen.
- Measured before the fix (390 wide, page at the top): header 77px, greeting bar 44px (to 121), region title 161 to 206, two dropdowns 252 to 381, tabs 405 to 454, assistant caption 478 to 497, bar 505 to 561, box 573 to 933.
- Fix:
  - **Scroll to the top when a question starts.** Fires only below 1024px, only when the box is not expanded, only if the assistant is not already within 24px of the top of the screen, and only at the moment the question starts (not when the reply lands, not on Start Again or chip removal). Smooth scroll, instant with reduced motion. Afterwards the bar is 28px from the top and the box runs 96px to 456px, so it fits both screens with room to spare (388px free at 844, 208px at 664).
  - **Cap the height on small screens.** Below 1024px the box is `min(360px, 100dvh - 8rem)`; from 1024px up it is exactly 360px, so the longest brief example still fits unscrolled. `dvh` follows Safari's toolbars. On a 390x300 screen the box is 172px and stays on screen.
  - `COMPACT_HEIGHT` moved from `Conversation` into `AssistantPanel` as a class string (Tailwind needs the class to be written out), with the measurement comment.
  - **CLAUDE.md:** the sentence saying the whole assistant becomes a fixed sheet below 1024px was misleading. It is true only when expanded (`useCoveringLayer` returns the sheet only while open). Corrected, plus the new compact rule. The 2026-12-19 entry above is history and is left as written.
- Checks:
  - tests, lint and build pass; no unit test (layout and scroll behaviour in a browser);
  - headless Chrome, 35 of 35 on the new code (the old code fails 8 of them: overhang, no scroll, no cap): at 390x844 and 390x664 the box is 360px and fully on screen after the question, the thread scrolls inside it, the assistant's height does not change when the reply lands, Start Again and Expand are 44px, a second question while already at the top does not scroll, a question after scrolling away does, the reply never scrolls, the expanded sheet does not scroll; reduced motion scrolls at once; at 1440 and 1024 the box is exactly 360px, nothing scrolls, and Expand then Esc still collapses and refocuses the button;
  - **not verified:** real Safari. Headless Chrome cannot move its toolbars, and `dvh` does not follow the on-screen keyboard, so with the keyboard open the visible area is smaller than `dvh`. A reply typed with the keyboard's Go key keeps the keyboard up. Not changed here.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Chat layout for the assistant
- Goal: the new boards "Assistant Layout: Compact Desktop", "Expanded Desktop", "Try Asking Opens Upward", "Phone Compact" and "Phone Expanded". Chat-app order: conversation box, then the bar, then the caption.
- Built:
  - **Order.** `AssistantPanel` renders the conversation first and the bar under it; the "AI Assistant" caption moved below the form in `AssistantBar`. Before the first question there is no box, only the bar and caption. The box and bar keep their place in the JSX in both states, so React keeps them mounted (typed text, focus, thread scroll and the Expand button survive).
  - **Expanded.** `useCoveringLayer` now places the whole assistant, not just the conversation: on desktop it is absolute from where the box starts (under the tabs, never above the screen) to the bottom of the window, so the bar and caption sit at the bottom; below 1024px it is the fixed sheet under the header as before. In both, the wrapper keeps its compact height in the page, so nothing underneath moves. Scroll lock, inert cards, Esc, Collapse, focus return and Show Results (expanded only, by decision) are unchanged.
  - **Try Asking direction** follows the expanded state: down over the cards when compact, up over the conversation when the bar is pinned at the bottom. Not measured, so it is predictable.
  - **Expand button** is the bordered secondary button from the boards; below 1024px icon only in a 44px square, with the label kept for screen readers. The header padding was cut so the header is no taller than before and the 360px box still fits the longest brief example (5px to spare, was 2px).
  - **Scroll anchoring off** (`overflow-anchor: none` on the dashboard). Without it, asking on a scrolled page made Chrome scroll by the box's height to hold the bar still, pushing the new box above the screen.
  - **Phone scroll rule kept.** The first question pushes the bar below the screen on a phone, so the scroll-to-top rule is still needed; it now brings the box to the top with the bar and caption under it. Phone follow-up placeholder shortened to "Ask a follow-up".
  - CLAUDE.md updated: dashboard order, design boards, the UI rules for the new order, pinned bar, dropdown direction, icon-only Expand and anchoring.
- Checks:
  - tests, lint and build pass; layout only, so no new unit tests;
  - headless Chrome, 79 of 79 at 1440x900, 1024x768, 390x844 and 390x664: no box before a question; caption under the bar; box appears at once with Thinking and the URL changes only after 2s; box 360px with the bar 12px under it; no scroll on desktop, including from scrollY 200 (no anchoring jump); compact menu opens down and Esc closes only it; expanded layer starts where the box started and ends at the bottom of the window, bar and caption pinned, scroll locked, cards inert and tabs not, menu opens up inside the layer, first Esc closes only the menu, a search while expanded updates the cards, Esc and Show Results collapse and refocus Expand; on phones the first question brings the box to the top with bar and caption on screen, no scroll on the second question or when the reply lands, Expand is 44x44 and named, the sheet runs to the bottom with the bar last and the menu opening up; no console errors;
  - measured at 1440x900: tabs end at 293, box 317 to 677, bar 689 to 745, caption ends 777. At 1024x768 the same, so the whole stack is on screen;
  - **not verified:** real iPhone Safari. The phone sheet does not yet follow the on-screen keyboard (next commit).
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Phone assistant sheet follows the keyboard
- Problem: below 1024px the expanded assistant is a fixed sheet with the bar pinned at the bottom. On iOS the on-screen keyboard does not shrink the layout viewport that fixed elements are placed against, so the bar would sit behind the keyboard. Also, the conversation header wrapped onto two rows on a 390px phone.
- Built:
  - **`sheetBox` in `src/lib/coveringLayout.ts`**, a pure function: the sheet runs from under the header (or from the top of what is visible, if iOS has panned the page past the header) to the bottom of the visible area, which is the top of the keyboard. Never below 160px. Seven unit tests.
  - **`useCoveringLayer`**: in sheet mode it reads `window.visualViewport` (falling back to `innerHeight`) and re-measures on its `resize` and `scroll` events. The sheet now uses `top` plus `height` instead of `bottom: 0`. Desktop still uses `innerHeight`, so a trackpad pinch-zoom never resizes the layer.
  - **Upward menu room**: `AssistantPanel` measures the space between the top of the layer and the bar once the layer is in place, and the upward Try Asking menu takes at most that height and scrolls inside. With the keyboard up every example stays reachable.
  - **Not used:** the `interactive-widget=resizes-content` viewport setting (Chromium on Android only; iOS Safari ignores it, and it would change the viewport for the whole app on Android), the VirtualKeyboard API (Chromium only) and `dvh` (it follows Safari's toolbars, not the keyboard).
  - **Header on one row.** Measured at 390: title group 170px plus buttons 136px plus gap 16px plus padding 40px is 362px, against 340px of room (310px at 360). Tried in the agreed order: smaller gaps alone reach 342px, still 2px too wide at 390. So below 640px the gaps are smaller **and** the count shows only its number (the word "Questions" stays for screen readers): about 286px, one row at 390 and 360, also at 10+ questions. Start Again stays a text button; making it icon-only was not needed (and alone it would wrap again at 10+ questions). Both tap targets stay 44px.
  - CLAUDE.md updated: the sheet follows the visible area, the upward menu is capped, the phone header.
- Checks:
  - tests (seven new), lint and build pass;
  - headless Chrome, 30 of 30 new checks: header on one row at 390 and 360 (also with a two-digit count), tap targets 44px, the accessible names "2 Questions" and "Expand"; a simulated keyboard (visualViewport overridden to 508px at 390x844 and 328px at 390x664, events fired) makes the sheet end exactly at the keyboard with the bar and caption above it and Collapse on screen; the menu opens up inside the sheet, is capped (323px and 143px) and scrolls to show the last example whole; a simulated 120px iOS pan moves the sheet with it; closing the keyboard restores full height; collapse refocuses Expand and unlocks scroll; on desktop the layer ignores the visual viewport and the menu fits without scrolling; no console errors;
  - commit 1's 79 checks rerun, all pass;
  - measured with the keyboard: at 390x844 sheet 77 to 508, box 93 to 393, bar 405 to 461; at 390x664 sheet 77 to 328, box 93 to 213 (cramped, a physical limit), bar 225 to 281, menu 143px, just room for the longest example (138px);
  - **not verified (needs a real iPhone):** that iOS reports the keyboard through `visualViewport` as simulated; whether iOS pans or scrolls the page anyway despite `overflow: hidden`; a frame where the bar sits under the keyboard during its animation, before the `resize` event lands; Safari's bottom toolbar overlapping the pinned bar; the page returning to the same place after the keyboard closes and Collapse is pressed.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Polish pass 1 of 4: motion tokens, control states and icon audit
- Goal: one consistent way for every control to respond (hover, pressed, focus, disabled), motion values defined once, and icons on one stroke and size scale. No new features, no layout or data changes; the assistant's behaviour is frozen.
- Built:
  - **Motion tokens** in `tokens.css`:
    - `--motion-fast` 150ms, `--motion-base` 200ms, `--motion-slow` 250ms, `--motion-stagger` 40ms, `--motion-shift` 6px, `--motion-zoom` 1.03, and two easings;
    - under `prefers-reduced-motion: reduce` they all become zero, so every transition and animation is instant from one place;
    - `index.css` maps them into Tailwind's theme. Tailwind's *default* transition duration and easing point at the tokens, so every `transition-colors` follows them. Four entry keyframes (fade, rise, drop, sheet) and a `stagger` utility are ready for the next commits.
  - **Control states.**
    - Buttons: primary pressed goes to ink (#1A1A1A); secondary pressed to stone; text buttons get an underline that fades in on hover and grey text while pressed.
    - Links: a new `link` button variant and a shared `textLinkClass` (`src/components/ui/text-link.ts`) for underlined links, where hover thickens the underline. This replaces the class string repeated in 5 files.
    - Selects, inputs and the textarea: the border darkens on hover; an input with an error keeps its ink border.
    - Chips and assistant reply buttons: hover ivory, pressed stone.
    - Header: inactive links get a stone underline on hover. Every header control now has the same transparent 2px bottom border, so all three are 34px tall.
  - **Tabs no longer shift.** The active tab turns bold, which made the tabs to its right move 4.66px (measured). The label now reserves its bold width with a hidden bold copy (`::after`, zero height, `visibility: hidden`, empty alternative text `/ ''`), so nothing moves and screen readers hear each tab once.
  - **Icon audit.**
    - Stroke: `LucideProvider strokeWidth={1.5}` in `main.tsx` sets it once. Six icons were on 2 and the form error icon on 1.75; all per-icon `strokeWidth` props are removed.
    - Sizes: on one scale, 16px inline, 20px lead and 32px emblem. The header icons went from 18 to 20px; the header height did not change, because the 20px text line already set it. The understood-chip X went from 12 to 16px, matching the page chips.
    - Advisor phone and email icons are now hidden from screen readers, and the words "Phone:" and "Email:" are read instead (an `aria-label` on a bare SVG is not reliably announced).
    - No icon was missing.
  - **Filters (1) fixed at 360px.** The button was squeezed to 87px, so its text wrapped. It no longer shrinks or wraps, the Sort select gives up 10px instead (157px at 360), and the gaps are 12px below 640px.
  - **44px tap targets:** the Filters button and the Sort select are 44px tall below 1024px (40px above, as before).
  - **Reduced motion:** the sign-in spinner no longer spins with reduced motion.
  - **CLAUDE.md:** two Style rules added (Motion, Icons).
- Checks:
  - tests (379), lint and build pass; no new unit tests (styles only);
  - headless Chrome, 64 of 64 against the production build:
    - header height identical to the pre-change baseline at 1440, 1024, 768, 390 and 360;
    - no horizontal overflow at any width;
    - "Filters (1)" on one line and on one row with Sort at 768, 390 and 360;
    - Filters and Sort 44px below 1024px, 40px above;
    - tab accessible names identical to the baseline from Chrome's accessibility tree (for example "Offices 12"), each label once, and 0.00px tab movement on four switches (baseline 4.66px);
    - hover, pressed and focus colours read from computed styles for primary, secondary and text buttons, an underlined link, a tab, a select, an input (and an invalid one), the header controls and a chip;
    - the built CSS has 15 hover rules, all inside `@media (hover: hover)`, and touch emulation shows no hover colours;
    - every icon has stroke 1.5 and is 16, 20 or 32px;
    - reduced motion: every computed transition is 0s, no animations run, and the spinner does not spin;
    - no console errors;
  - the assistant is unchanged (9 of 9): tabs end at 293, box 317 to 677, bar 689 to 745 at 1440x900, the reply lands after 2023ms with the URL unchanged before it, Start Again and Show Results are still underlined, and Esc collapses and refocuses Expand;
  - **not verified:** real iPhone hover behaviour and VoiceOver reading of the tabs.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Polish pass 2 of 4: card hover, image fade and card entrance
- Goal: cards respond to hover and keyboard focus, photos fade in over ivory instead of popping in, and cards rise in with a short stagger.
- Decisions along the way:
  - The plan's "arrival only" stagger (no replay on tab, filter or Back) was dropped by the client after two lint warnings showed it needed a memory of earlier renders. Cards now rise in **every time they mount**. Nothing remembers earlier renders.
  - First found by the checks: the results were keyed by the whole query string, so every filter change remounted (and replayed) every card. Now nothing remounts.
  - Second found by the checks: sorting moves existing card elements, and a browser restarts a CSS animation when its element moves. Each card now plays its entrance once and then drops the animation class.
- Built:
  - **`FadeInImage`** (new): starts transparent and fades in on load (`--motion-slow`); its parent shows ivory meanwhile. A cached image is caught in a ref callback before the first paint, and a broken image is shown rather than left invisible. It also carries the zoom transition, so cards only set the zoomed value.
  - **Card:**
    - hover and keyboard focus (`has-focus-visible`, so a tap does not count) darken the border and zoom the photo to `--motion-zoom` (1.03) inside an `overflow-hidden` frame;
    - the name's underline fades in on hover;
    - entrance `animate-rise-in` (opacity plus a 6px rise, 250ms), delayed by `--i × --motion-stagger`;
    - `onAnimationEnd` drops the class only when `event.target === event.currentTarget`, so an animation inside the card cannot end it early.
  - **`staggerIndex(index, cap)`** in `src/lib/motion.ts` (`index % 12`), with 3 tests: each Show More batch counts from 0, so the 12 new cards start at once instead of waiting behind the ones on screen.
  - **`PropertyResults`:** no longer keyed by the query. The Show More count is stored together with the region and query it belongs to, and read during render (back to 12 when they differ). The component and its cards stay mounted, keyed by property id.
  - **Gateway skeleton:** no longer pulses (the only loop left is the assistant glow, plus the thinking dots, which are frozen).
  - **CLAUDE.md:** the card entrance rule.
- Checks:
  - tests (382: 3 new, 12 for the dropped rule removed), lint (0 warnings) and build pass;
  - headless Chrome at 4x CPU, 45 of 45:
    - first load: 12 cards rise in at 0, 40 … 440ms, animating only opacity and transform; afterwards no transform, opacity 1 and no `will-change`, and the class is off every card;
    - Show More: the first 12 cards are the same nodes and do not replay (12 of 12); the 12 new cards stagger from 0;
    - Offices tab: 8 of 8 kept cards do not replay, and 4 new cards animate; Show More resets to 12;
    - min-yield filter: 10 of 10 kept cards do not replay;
    - sort: 4 of 4 kept cards do not replay, and the new ones animate;
    - region change and in-app Back animate;
    - Back from a property page is restored from the back-forward cache exactly as it was left (no replay; the browser's behaviour);
    - hover gives a black border and 1.03 zoom inside the frame, and the name underline shows; keyboard focus does the same; touch does neither;
    - photos end at opacity 1 over ivory; cached photos show 5ms after the cards appear (they are lazy, so even cached ones wait for layout);
    - reduced motion: every card is shown at once, nothing runs, the 0ms entrance still ends so the class comes off, and there is no zoom;
    - no horizontal overflow at 1440, 1024, 768, 390 and 360; no console errors;
  - once-only entrance, 12 of 12:
    - a bubbling `animationend` sent from a card's photo during its entrance leaves the entrance running;
    - with photos held back 2s, the entrance still ends on time and the photos fade in later without the card animating again;
    - five sorts in a row replay nothing (4 of 4, 0 kept, 6 of 6, 7 of 7, 5 of 5);
    - a tab frozen during the entrance drops the class as soon as it is visible again, then sorts without replay (4 of 4);
  - commit 1 checks 64 of 64; assistant 9 of 9 (positions and the 2000ms pause unchanged);
  - **layout shift (CLS):** 0.00 for Show More, tab, filter and sort. First load measures 0.001, the same as the build before this slice (0.0014 / 0.0005 / 0.0005 over 3 runs). It comes from the tab list and header shifting as content loads, before any card animates. Pre-existing, left for later;
  - **long animation frames at 4x CPU:** 1 to 3 per first load (52 to 77ms), none during Show More;
  - **known limit:** if a card's own `animationend` never reaches React, the class stays and that card would replay if a later sort moved it (simulated: 3 of 4). A hidden or frozen tab does not cause this, because the events arrive when the tab is visible again. Harmless: one extra 250ms rise;
  - **not verified:** real iPhone, and how the 40ms stagger feels (the last of 12 cards finishes at 690ms; to tune it, change `--motion-stagger` in `tokens.css`).
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Polish pass 3 of 4: menu, sheet and modal transitions
- Goal: menus, the filter sheet and the property modals arrive with a short, calm entrance. Closing stays instant. No layout changes; the assistant's behaviour is frozen (only the Try Asking menu and Show Results gain an entrance).
- Built (only the existing `--animate-*` utilities and motion tokens; no raw durations, no `transition-all`, no `will-change`):
  - **Account menu** (`Header`): fades in and drops 6px (`animate-menu-down`, 200ms). The chevron turns 180° while open; its transition class is only present while open, so it turns back instantly on close, like the menu.
  - **Try Asking** (`TryAskingMenu`): `animate-menu-down` when compact (opens down, slides from above), `animate-menu-up` when expanded (opens up, slides from below). Opacity and transform only, so the menu-room measurement (bar and section, never the menu) is untouched.
  - **Show Results** (`ChatMessage`): opacity fade on mount.
  - **Filter sheet** (`FilterSheet`): `open:animate-sheet-in` slides it in from the right (250ms) and `backdrop:animate-fade-in` fades the dimmed page. An animation starts whenever an element goes from hidden to shown, so the native `<dialog>`'s `[open]` state is the trigger; closing removes `[open]` and it disappears at once.
  - **Modals** (`Modal`): `open:animate-modal-in` (fade plus a 6px rise, 250ms) and a fading backdrop.
  - **Handover** (`ActionPanel`): Download → Request Access closes one dialog and opens the next in the same frame. A fresh backdrop fading in from zero would make the dimmed page blink bright, so a modal opened by handover keeps its backdrop steady (`fadeBackdrop={false}`, held in a `handedOver` state that resets on any panel button). The second modal still rises in.
  - **Confirmation and "Access requested"** (`ModalConfirmation`, `ActionPanel`): fade in. Focus handling is unchanged (the confirmation still takes focus on mount; opacity does not affect focus).
  - CLAUDE.md: one sentence added to the Motion rule.
- Checks:
  - tests (382), lint (0 warnings, no suppressions) and build pass; no new unit tests (styles only);
  - headless Chrome over CDP against `vite preview`, **505 of 505** (scripts rewritten this session; the earlier scratch scripts were gone):
    - each entrance read from the browser's own animation list: account menu `drop-in` 200ms, Try Asking `drop-in` / `rise-in` 200ms, Show Results `fade-in` 200ms, sheet `sheet-in` 250ms (transform only), modals `rise-in` 250ms, backdrops `fade-in` 200ms, confirmation and "Access requested" `fade-in` 200ms; all `backwards` fill; keyframes touch only opacity and transform;
    - on the first visible frame each one starts hidden (for example the modal at opacity 0, 6px low; the compact menu 6px up, the expanded menu 6px down; the sheet off to the right) and afterwards nothing is running, transform and translate are `none`, opacity 1, `will-change` auto;
    - handover: exactly one dialog open, the second rises in, its backdrop does not animate and stays at full dimness;
    - closing: menus, sheet and modals are gone on the next check, the chevron is back at `none` with no animation running;
    - dialogs at 1440, 1024, 768, 390 and 360 (the sheet exists only below 1024): focus starts inside; 25 Tabs (sheet) and 12 Tabs (modal) never reach anything outside; Esc and Close return focus to Filters, Download, Request Access and Speak to Knight Frank as before; the confirmation takes focus; no horizontal overflow while the sheet slides;
    - reduced motion at 1440 and 390: every menu, sheet, modal, backdrop, confirmation and Show Results is at full opacity with no transform on its first frame;
    - **layout shift at 4x CPU, counting every shift (stricter than CLS, which ignores shifts right after a click): 0.00 for each opening**: account menu, both Try Asking directions, the sheet at three widths, and each modal (memorandum, handover, access, contact) at five widths. Long animation frames: none in any window;
    - reported, not caused by this slice: replacing a modal's form with its shorter confirmation re-centres the dialog (0.01 to 0.20, larger on phones, where the new "Access requested" line also pushes the summary down), and Expand moves the bar (frozen layout). Both happen right after a click, so the CLS metric itself ignores them;
  - assistant, 24 of 24: at 1440x900 and 1024x768 tabs end 293, box 317 to 677, bar 689 to 745, caption 777; Thinking at 16ms, URL unchanged at 1900ms, reply and URL change at 2020 to 2025ms; the expanded layer runs from 317 to the window bottom with scroll locked and cards inert; Esc closes the menu, then collapses and refocuses Expand; the simulated keyboard gives exactly the recorded figures (390x844: sheet 77 to 508, box 93 to 393, bar 405 to 461, menu 323px; 390x664: sheet 77 to 328, box 93 to 213, bar 225 to 281, menu 143px);
  - commits 1 and 2, a rerun subset of 46: no horizontal overflow on the gateway, dashboard and property page at five widths; every icon stroke 1.5 and 16/20/32px; Filters on one line and 44px with Sort below 1024, Sort 40px above; header controls 34px; tabs move 0.00px; all `:hover` rules inside `@media (hover: hover)`; reduced motion leaves no transition above 0s; cards stagger 0 to 440ms and clean up; Show More, tab and sort replay no kept card, CLS 0.00 (standard metric, as in commit 2); hover gives the black border and 1.03 zoom;
  - **not verified:** real iPhone Safari (the sheet slide and backdrop fade on a real device; `::backdrop` reads the motion tokens only in Safari 17.4 and later, and older versions show the backdrop at once, which is harmless).
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Polish pass 4 of 4: gateway, login and detail page motion
- Goal: the last three screens get the same calm motion as the dashboard. No layout changes; the assistant is untouched. Only the existing motion tokens and `--animate-*` utilities; no raw durations, no `transition-all`, no `will-change`.
- Built:
  - **Region tiles** (`RegionTile`, `RegionsPage`):
    - the photo zooms to `--motion-zoom` (1.03) inside its frame and the arrow moves 4px right, on hover and on keyboard focus;
    - pressed: the text area turns ivory;
    - the photo is a `FadeInImage` over ivory, and the `onError` fallback to the "Region Image" placeholder is unchanged;
    - the tiles rise in with the 40ms stagger on every visit, with the cards' once-only pattern (the class comes off on the tile's own `animationend`, with the target guard);
    - the skeleton stays static.
    - **Decision:** the brief said `has-[:focus-visible]`, but the tile *is* the link, and `:has()` only looks at descendants, so it would never match. It uses `group-focus-visible` instead (the card uses `has-` because its focusable link is inside it). A tap never counts as focus-visible, so touch still never zooms.
  - **Login** (`AuthLayout`, `FormError`, `CodeInput`):
    - the cover photo fades in (`FadeInImage`);
    - the form area sits in a wrapper keyed by the path, so going from Login to Verify mounts a fresh wrapper that fades in (opacity only). The photo, logo, tagline and vision line are the same elements and do not move. The wrapper is a flex column, so the page's own `self-center` lays it out exactly as before. The form also fades in on the first visit to `/login`;
    - the error banner fades in; its `role="alert"` region never unmounts, so announcements are unchanged;
    - the code boxes get `transition-colors`, so the active border eases to black (the 1px to 2px width step stays instant).
  - **Property detail** (`PropertyDetailPage`, `ActionPanel`):
    - Back to Results: the underline fades in on hover and the arrow moves 2px left;
    - the hero is a `FadeInImage` over ivory, with no zoom;
    - the page reveals in 4 steps of 40ms: title block, hero and key figures, action panel, lower sections (rise-in, backwards fill). The steps are static `[--i:n]` classes. `ActionPanel` takes a `className`, so the animation sits on the panel itself (the `aside`), inside the sticky wrapper, never on the wrapper or above it;
    - the skeleton stays static.
  - **`FadeInImage` with reduced motion:** the photo is never hidden while it loads, so it paints the moment the browser has it, like a plain `<img>`. Found by the checks: a photo that finished downloading in the same frame it was mounted stayed invisible until its load event, one frame later.
  - **CLAUDE.md:** one sentence added to the card entrance rule (tiles, the four-step reveal, and never animating the sticky wrapper).
- Checks:
  - tests (382), lint (0 warnings, no suppressions) and build pass; no new unit tests (styles only);
  - **layout:** the pre-change build was built into the scratchpad and served next to the new one. Key elements were measured after every entrance had ended, at 1440, 1024, 768, 390 and 360: header, title, every tile's photo, text and arrow, the login and verify form, logo, footer and cover, and the detail page's back link, title, hero, figures, panel, sticky wrapper, lower sections and footer. Identical to 0.1px (20 of 20 pages);
  - headless Chrome over CDP against `vite preview`, commit 4 checks **144 of 150** (the 6 failures are the existing layout shifts listed below):
    - gateway at 4x CPU, cold cache: 8 tiles rise in once each at 0 to 280ms (`rise-in`, 250ms, backwards, opacity and transform only). Each tile starts hidden and lowered on its first frame. Afterwards the class and `--i` are off, and no tile or ancestor up to `html` has a transform, translate, `will-change` or opacity below 1. All 8 photos start transparent, fade in over ivory and end at opacity 1, with no scale at rest;
    - warm cache (reload): the tiles rise in again and every photo ends at opacity 1. After an in-app Back, the photos are already complete when React mounts them, so they show at their own opacity 1 with no fade and rise in with their tile;
    - once-only: two re-sorts of the tile elements replay nothing. A bubbling `animationend` sent from a photo during a slowed entrance leaves it running, and the tile's own end then drops the class. With photos held back 2s, the entrance ends on time and the photos fade in later with no replay. A failed photo falls back to the placeholder;
    - hover: black border, photo 1.03 (`--motion-slow`), arrow 4px (`--motion-fast`). Pressed: text area ivory, then back to rest. Keyboard focus: the 2px black outline, photo 1.03, arrow 4px. Touch at 390: no zoom and no arrow move;
    - login: the form area runs one `fade-in` (200ms, opacity only) and nothing else animates. The cover starts transparent and fades in over ivory. Two wrong passwords give two banner fades in the same alert region, still referenced by `aria-describedby`;
    - Login to Verify: the main element, logo, footer and cover are the same elements with no animation or transition on them; the only new animation is the new wrapper's fade (plus the existing Signing In spinner in the outgoing form). The active code box's border colour transitions over 150ms to black, 2px. A wrong code fades its banner in. Reloading at `/login/verify` returns to `/login`;
    - detail at 4x CPU: 4 steps at 0, 40, 80 and 120ms (`rise-in`, 250ms, backwards) and no other animation. On its first frame the title and panel start hidden and lowered. The sticky wrapper and every ancestor up to `html` never animated or transitioned. Afterwards nothing is left on the sections, the panel or its ancestors. The hero fades in over ivory and does not zoom on hover. Back to Results: underline transparent, then the text colour on hover, arrow -2px;
    - **sticky panel:** scrolled in 20px steps at 1440x900 and 1024x768, normal and reduced motion. The panel's top is 32px at every step once it reaches the top, with no step off the expected position (25 and 34 stuck steps). At these window sizes the page ends before the panel's grid area does, so it stays stuck to the bottom of the page;
    - every animation on these pages touches only opacity and transform; transitions touch only opacity, scale, translate and colours; nothing is left running;
    - reduced motion, cold and warm cache: on their first frame every tile, form area, banner, title, section and panel is at full opacity and untransformed, and every photo is at opacity 1, downloaded or not. Nothing runs and every transition is 0s;
    - widths 1440, 1024, 768, 390 and 360: no horizontal overflow; header height unchanged (67px, and 77px at 390 and 360); no console errors. 22 screenshots;
  - **layout shift at 4x CPU, first load:** gateway 0.00 at every width, cold and warm. Login 0.00, except 0.01 at 1024 from the tagline rewrapping when the serif font arrives. Verify arriving 0.00 on desktop and 0.01 at 390 and 360, where the taller verify form moves the footer. Detail 0.04 at 1440, 0.02 at 1024 and 0.00 below, where the short loading skeleton lets the footer show and the content then pushes it off screen. **All of these measure the same or worse on the pre-change build** (login at 1024 was 0.06 before, now 0.01, because the form is still invisible while the font swaps). Left for a later fix: making the detail skeleton as tall as the page would change the skeleton's layout;
  - **long animation frames at 4x CPU:** 1 to 3 per cold first load (50 to 115ms, from the first script run and render, similar on the old build); none for the warm gateway or for Login to Verify;
  - assistant 24 of 24 (tabs end 293, box 317 to 677, bar 689 to 745, caption 777 at 1440x900 and 1024x768; the 2000ms pause; the simulated keyboard figures unchanged); commit 1 and 2 subset 46 of 46; commit 3 505 of 505;
  - **not verified:** real iPhone Safari (the tile press colour on touch, the fades on a real device) and how the 4-step reveal feels to a person.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-20: Docs: tidy CLAUDE.md after the polish pass
- Built: documentation only, no code, tests, data or styles changed. The motion rules from the four polish commits are now one headed block ("Motion and states"); Icons and Tap targets are their own short bullets; a "Current status" section lists what is built and not built (checked against the code); a "Working rules for Claude Code" subsection sits under "How to work with me". Stale items were listed in the report, not fixed.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Docs: bring CLAUDE.md in line with the code
- Built: documentation only. Fixed the stale items: Zustand persistence (session only), build order (1 to 6 finished, detail page built, stretch list as future work), commands (build, preview, data:generate), Netlify (Node 26, `netlify.toml` exists), images (WebP regions, JPG UK photos, no fictional photos, credits rule), the follow-up chips known gap, and the favourites placeholder note.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Red sparkle loader in the assistant thinking bubble
- Built: the three pulsing dots in the "Thinking" bubble are replaced by three red four-point sparkles (`ThinkingSparkles`, 20px, decorative) that pulse one after another. The loop length and the step between sparkles are tokens (`--motion-loop` 1400ms, `--motion-loop-step` 250ms); `index.css` maps the `sparkle-pulse` keyframes (opacity and transform only), the `animate-sparkle-pulse` utility and a `loop-stagger` utility. Under reduced motion the animation is switched off (not a 0ms loop) and the sparkles rest at opacity 0.85. The 2000ms pause, live region, store and layout code are unchanged. CLAUDE.md: red allowed for the Thinking sparkle (on ivory), and the Motion block names the two loops. New `ThinkingBubble.test.tsx` (4 tests, server-rendered, since no DOM test library is installed).
- Checks: 386 tests, lint (0 warnings) and build pass. Headless Chrome against the old and new production builds at 1440x900 and 390x664, normal and reduced motion: keyframes touch only opacity and transform, 1400ms infinite with delays 0, 250 and 500ms, red on ivory, 20x20; reduced motion has no animation and opacity 0.85; the reply lands 2026 to 2039ms after the question; bubble height 40px before and after; the compact box is identical before and after (1440: one exchange fits unscrolled; 390: the longest query's exchange already overflowed by 169px before this change, unchanged). No console errors. Earlier assistant check scripts (keyboard sheet, expand, focus) are gone and were not rerun.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Account menu placeholders and red Log Out
- Built: the account menu lists Profile, Settings and Dark Mode (non-functional placeholders with the shared hover and pressed colours; the menu stays open when they are clicked), a thin divider, then Log Out in `--kf-red` (behaviour unchanged). Esc now returns focus to the Account button. Red contrast: 5.42:1 on white, 4.85:1 on the ivory hover; red on the stone pressed colour is 4.01:1, so Log Out's pressed state turns the text ink instead. CLAUDE.md: red allowed for Log Out; placeholders noted.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Show United Kingdom instead of UK
- Built: `regionLabel(region)` in `src/lib/regionLabel.ts` maps "UK" to "United Kingdom" (every other region unchanged). Used by the gateway tile (title and photo alt), the dashboard title and Region dropdown options, the results line, the assistant's replies ("in the United Kingdom", via `describePlace`), the "Region: United Kingdom" understood chip and the footer. Not changed: the data value, the `/region/uk` slug, property ids, the generator and the parser's synonyms. Tests: 2 new for the helper; only expectations that assert displayed text were updated (replies and the region chip), no parser test weakened. CLAUDE.md: the `regionLabel` rule, and the compact-box line now says the longest query fits at desktop widths while on phones the thread scrolls inside the box (about 169px on a 390px phone).
- Checks: 388 tests, lint (0 warnings) and build pass. Headless Chrome on the production build: tile title is one line at 1440, 768, 390 and 360 and two lines at 1024 (same as "Rest of the World", so tile heights stay equal); no overflow. Dashboard title and both dropdowns fit at 1440, 390 and 360 (select widths unchanged at 200px). The results line "12 Opportunities in United Kingdom, Offices" is one line at 1440 and 390 and wraps to two lines at 360 (no overflow). Assistant, longest brief query: the compact box fits it at 1440x900 (0px overflow) and scrolls by 169px at 390x664, identical to before. No page overflow anywhere.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-20: Stock photos for the 30 sample-data properties
- Built: each fictional record has one stock photo (no repeats), chosen by asset class and by the wording in its name or summary. The assignment is the `STOCK_PHOTOS` table in `scripts/generate-properties.ts`, keyed by record name; the generator throws if a record has none, and `properties.json` is regenerated, not edited. 30 JPEGs `stock-*.jpg` in `public/images/properties`, resized from copies with sips (1600px wide at most, nothing upscaled; quality lowered from 80 until each was under 300 KB, 7.7 MB in all). Alt text names the photo type only. No component changed (cards and the detail page already use `images[0]`). Four new data tests: one photo that exists, no shared photo, photo fits the asset class, data centres use a data centre photo. The photos were chosen from file names and record wording only, never viewed. `docs/image-credits.md` is not updated yet.
- Checks: 392 tests, lint (0 warnings) and build pass. Headless Chrome on the production build at 1440 and 390, cache off: every fictional card in all 7 non-UK regions shows a loaded photo (no placeholder), all 30 detail heroes load, no 4xx or 5xx responses, no console errors, CLS 0.00 on every dashboard at 4x CPU throttling. Bytes per region page 0.6 to 1.9 MB (Europe, 8 cards, the most).
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Favourites (proof of concept, browser only)
- Built, in two commits.
  - Commit 1, store: `src/lib/favourites.ts` (pure rules: add puts the id first, remove, toggle, `sanitiseIds` for whatever comes out of storage, `savedProperties` keeps the saved order and skips ids no longer in the data). `src/store/favouritesStore.ts` is a Zustand store persisted to localStorage under `favourites`, version 1, ids only, cleaned on the way in. Nothing stored (or storage cleared) means an empty list. The store module listens for the browser `storage` event and rehydrates, so every tab stays in sync; rehydrating never writes, so tabs cannot ping-pong. Separate from the session store, so Log Out keeps favourites.
  - Commit 2, UI: `FavouriteButton`, a 44px square toggle with a black lucide heart (outline, filled when saved; only the fill changes, through the shared colour transition). Its name and title are fixed ("Save To Favourites") and `aria-pressed` carries the state. It takes `saved` and `onToggle` as props, and the property page reads the store and passes them down. The heart sits beside the title on the property page, inside the existing title reveal; the sticky wrapper is untouched.
  - `/favourites` route (protected) and `FavouritesPage`: a heading, "N Saved Opportunities across all regions", a Clear All text button (no confirmation), every saved card newest first with a Remove text button in the card footer (focus then moves to the heading), loading, empty and error states, and pruning of stale ids once the data has loaded. `usePageTitle` sets the tab title.
  - The header Favourites placeholder is now a link with the count (0 included; ", N saved" for screen readers) and `aria-current` on the page. `PropertyCard` has an optional `footer`, and `PropertyGrid` an optional `cardFooter`.
  - `backHref` became `backLink`, which also trusts exactly `/favourites` and then reads "Back to Favourites".
- Problem met: two component tests failed twice. On the server, zustand v5 always renders the store's starting state (`getInitialState`), and the bound hook only holds a copy of the store's functions, so neither `setState` nor mocking the copy reached the render. Fix (agreed): the heart takes its state as props, and the non-zero header count is checked in the browser instead.
- Checks: 433 tests (41 new), lint (0 warnings) and build pass. Headless Chrome over CDP against `vite preview`, with the pre-change build served next to it (a scratchpad worktree). 145 of 145 checks passed:
  - **flow, 67 of 67:**
    - header count 0, then 1 after saving one, 3 after saving three, 2 after removing one (with ", N saved" for screen readers);
    - heart fill transparent, then black; the name never changes;
    - the Favourites page shows 3 regions newest first, has the right tab title and current link, and no hearts on the cards;
    - a card opened from Favourites says "Back to Favourites";
    - Remove (mouse and Enter) opens no tab and does not navigate; the photo and name still open the property in a new tab; the card figures were never a link;
    - keyboard: Tab to the heart with a visible 2px outline, Enter and Space toggle it;
    - two tabs: a save in A appears in B's count and cards without a reload, and a remove and a Clear All in B update A;
    - refresh keeps the list; Clear All shows the empty state and Browse Regions works; stale ids are skipped and pruned;
    - the fill transition is 0.15s, and 0s with reduced motion; Log Out keeps favourites; no console errors;
  - **layout, 56 of 56:**
    - header height unchanged with 0 and 12 saved: 67px at 1440, 1024 and 768, 77px at 390 and 360; the count stays on one line;
    - long titles (the longest real name, and a synthetic one with a long unbroken word) at 1440, 768, 390 and 360: the heart stays 44×44 beside the title, the title does not overflow, no horizontal scroll, the title reveal and the hero position are the same as before;
    - Remove and Clear All are 44px tall below 1024px; no overflow on /favourites at five widths;
    - CLS at 4x CPU, cold cache: /favourites 0.00 (empty and 3 saved, 1440 and 390);
  - **assistant, 22 of 22:** the four example queries give the same URLs, replies, cards and compare tables as the old build; replies at 2033 to 2046ms; box 360px; Expand and Esc with focus back on the button.
- Measured but not changed:
  - property page CLS is the same before and after: 0.04 at 1440, 0.08 at 1024, 0.19 at 390. These are higher than the numbers logged earlier (0.02 at 1024, 0.00 below), but identical on both builds in this run, so the heart adds nothing. The cause is the short detail skeleton (left for a later fix).
  - From 640 to 1023px every header control is 34px tall (Regions and Account too), below the 44px tap-target rule; this was already the case before this change.
- Not verified: a real iPhone, and how the fill change feels to a person.
- Tools / model: Claude Code, Claude Opus 5.5
- Approximate time: [fill in]

## 2026-12-21: Red Remove button and red saved heart
- Built: the Remove button on the Favourites page has red text and a 1px red border on white (ivory on hover; pressed turns the text ink on stone and keeps the red border), with 8 to 12px side padding and the same height as before. The saved heart is filled and stroked in `--kf-red`; the unsaved outline, the button's border, hover and pressed colours, the name and `aria-pressed` are unchanged. CLAUDE.md lists the two new uses of red.
- Checks: 433 tests, lint (0 warnings) and build pass. Headless Chrome on the production build at 1440, 768 and 390, 70 of 70: computed colours at rest, hover, pressed and keyboard focus; header, card and page heights identical to the previous commit; no console errors.
- Contrast (no disabled state on either control): Remove text 5.42:1 on white, 4.85:1 on ivory, pressed ink on stone 12.88:1; its red border 5.42, 4.85 and 4.01:1. Red text on stone would be 4.01:1, hence the ink. Saved heart 5.42:1 on white, 4.85 on ivory, 4.01 on stone. The heart button's own stone border is 1.66:1 on white (unchanged; the icon identifies the control).
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Every region has every asset class (17 sample records)
- Built: 17 fictional records appended to the generator's `rows` (95 records in all, 47 fictional), so no region has an empty asset-class tab. Existing ids and content are unchanged. 16 reuse existing stock photos, chosen by file name and record name without viewing them; Dubai Creek Residential has its own photo, resized from a copy with sips (1600x913, 275 KB). Stock photos may now be shared between records, though not within one region. `docs/image-credits.md` is not updated yet.
- Tests changed: totals and per-region counts (78 to 95); a new per-region by per-class count table; "no shared photo" replaced by "one photo that exists"; three named exceptions to the photo-fits-class rule; the Dubai city filter now finds three; the average asking price across all regions is $75.21m, 94 of 95 (was $76.02m, 77 of 78).
- Checks: 433 tests, lint (0 warnings) and build pass; all 78 earlier records are identical by id. Headless Chrome on the production build at 1440 and 390: six non-empty tabs in all 8 regions, no broken photos, all 17 new property pages load their photo, CLS 0.000 on every dashboard at 4x CPU, the four example queries reply as before, no console errors. On the gateway only Asia's yield range moved (4.2 to 7.9% became 4.1 to 8.0%).
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Readme placeholders and feature status
- Built: `readme.md` now has the live URL and the demo login (checked against `src/data/demo-investor.ts`). The feature table says what is built and what is not, headings are in Title Case, and two lines no longer mention a Compare page, recently viewed or compare state. The three "[to complete]" lines are left for the author.
- Checks: documentation only; no code changed.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Per-page document titles
- Built: every page calls `usePageTitle` and reads "`<Page>` | Knight Frank". The suffix comes from `formatPageTitle` in the same file. The dashboard uses the region label (or "Region Not Found"); the property page uses the property name, and "Property" while loading, on error or for an unknown id. Favourites drops its longer suffix. CLAUDE.md updated.
- Checks: 435 tests (2 new), lint (0 warnings) and build pass. Headless Chrome at 1440 on the production build: titles correct on every route, all 8 regions, the not-found cases, Back and Forward and a blocked data file; no console errors on the normal pass.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Readme Build Log section
- Built: the three "[to complete]" lines in `readme.md` now hold the author's text on hours, AI tools and where AI was used. The bracketed "[confirm ...]" items are left for the author.
- Checks: documentation only; no code changed.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Readme Build Log corrections
- Built: corrected where sample data is labelled, how the stock photos were chosen and matched, and where the browser checks ran, and added a pointer to the photograph credits.
- Checks: documentation only; no code changed.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-21: Prices and net income in USD
- Built: cards, Favourites, the compare table and the assistant's answers show price and net income in USD (`formatUSD`, sharing `formatMoney`'s rounding). The property page leads with USD, with "Local price" and "Local income" lines for non-USD records. One footer sentence says so, and the footer paragraph now wraps beside the tagline so the region gateway keeps its photo height. Parser, filters, URL and rail unchanged. CLAUDE.md updated.
- Checks: 443 tests, lint (0 warnings) and build pass. Headless Chrome on the production build at 1440 and 390: all 95 cards and 95 property pages match the data, no figure wraps or spills, compare table and three assistant answers read USD, no console errors. The gateway fits one screen at 1440, 1280 and 1024.
- Tools / model: Claude Code, Claude Sonnet 5.5
- Approximate time: [fill in]

## 2026-12-22: Live site address
- Built: `readme.md` now gives the live site as https://kf-project.netlify.app, in the live demo line and the Netlify badge link. The badge image uses the site id, so it is unchanged.
- Checks: documentation only; no code changed.
- Tools / model: Claude Code, Claude Sonnet 5.6
- Approximate time: [fill in]

## 2026-12-22: Crawler and rights protection
- Built: `public/robots.txt` disallows all crawlers and names the main AI crawlers; a robots meta tag in `index.html` and an `X-Robots-Tag` header in `netlify.toml` ask for no indexing or archiving; a "Rights and Use" section in `readme.md` states the rights. These are requests to well-behaved crawlers, not access control.
- Checks: tests, lint and build; `dist/robots.txt` compared with `public/robots.txt`. No app code changed.
- Tools / model: Claude Code, Claude Sonnet 5.6
- Approximate time: [fill in]

## 2026-12-22: Properties open in the same tab
- Built: property cards open the detail page in the same tab. A new tab asked for the login again when the browser blocked site storage, or when another tab was part-way through signing in. Back to Results still uses the `from` parameter.
- Checks: 443 tests, lint and build pass. Headless Chrome: opening a property works in both cases above, and browser Back returns to the same scroll position.
- Tools / model: Claude (project thread), Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-23: Snowflake button (Easter egg)
- Built: a snowflake button at the right of the greeting bar plays one snowfall of 40 grey flakes, about 5 seconds, then removes them. `SnowButton` holds the flakes in state, `Snowfall` draws them and reports when the last one lands, and `src/lib/snowflakes.ts` picks each flake's random size, position and speed. The fall time is the `--motion-snow` token. CLAUDE.md: one new motion exception.
- Checks: 446 tests (3 new), lint and build pass. Headless Chrome on the production build at 1440 and 390: repeat presses do not add flakes, the snow clears and can be played again, clicks pass through it, the page size does not change, no console errors. The button is hidden under reduced motion. Not verified: a real iPhone.
- Tools / model: Claude (project thread), Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-24: Compare page, slice 1 of 5: saved compare list
- Built (on the `preview` branch): the list behind the coming Compare page; nothing visible changes. `src/lib/compareList.ts` holds the rules (at most 3 ids, new ones last, a fourth refused) and reuses `removeId` and `sanitiseIds` from favourites. `src/store/compareStore.ts` saves the ids in localStorage under `compare`, syncs open tabs and keeps the list on Log Out. CLAUDE.md updated.
- Checks: 474 tests (28 new), lint and build pass. No browser check: no page uses the store yet.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-24: Compare page, slice 2 of 5: property button and header tab
- Built (on the `preview` branch): `CompareButton` beside the heart on the property page ("Compare", "Added to Compare", or a "Compare Is Full" link); a Compare item with its count in the header; and a protected `/compare` page that lists the added names, with empty, loading and error states. The comparison itself is slice 3. CLAUDE.md updated.
- Checks: 483 tests (9 new), lint and build pass. Headless Chrome on the production build at 1440, 768, 390 and 360: add, remove, re-add, a fourth property, refresh, Log Out, a second tab, Tab, Enter and Space, the longest property name, no sideways scroll, no console errors. With counts of 12 and 3 the header stays on one row at every width tried (67px, 77px below 640px); the tightest is 33px to spare, at 640px, so no gap was changed. Not verified: a real phone, a screen reader, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-24: Compare page, slice 3 of 5: the desktop comparison
- Built (on the `preview` branch): `/compare` shows 2 or 3 properties side by side at 768px and wider. `src/lib/comparison.ts` works out every row, tag and bar; `ComparisonTable` and `ComparisonCell` draw them in one real table whose names row stays at the top while scrolling. An X removes a property, one property shows an explanation, and phones keep the simple list. The property page says "Back to Compare". The button styles moved to `ui/button-variants.ts`, so a link can look like a button. CLAUDE.md and `readme.md` updated.
- Known limit: UK sizes use mixed area measures. Two records give net sales area and one gross internal area, and the rest do not say. Size is ranked anyway, with the measure in the note under the figure. Price Per sqm has the same limit, without a note.
- Checks: 523 tests (40 new), lint and build pass. Headless Chrome on the production build at 1440, 1024 and 768: two and three properties, the longest names, missing figures, a confidential record, passing rent beside a sample record, pinned names, no text outside its cell, no sideways scroll. Also removal from 3 to 0 with focus, View Property and back, the names Chrome gives a screen reader, the list at 390, and no console errors. Not verified: a real screen reader, a real tablet, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-24: Compare page, slice 4 of 5: controls and printable comparison
- Built (on the `preview` branch): Add Property (a modal of the favourites not yet compared), Show Differences Only (hides rows that read the same and counts them) and Download Comparison (the browser's print window, A4 portrait, no package). The rules are `differencesOnly` in `src/lib/comparison.ts` and `addableFavourites` in `src/lib/compareList.ts`. The print styles use a `paper:` variant that applies only while the comparison table is on the page. CSS, not `useMediaQuery`, now chooses between the table and the phone list. CLAUDE.md updated.
- Checks: 544 tests (21 new), lint and build pass. Headless Chrome on the production build at 1440, 1024, 768 and 390: adding from 0 to 3, focus, Esc, Close and Tab, the empty messages, changes from another browsing context while the modal is open, the checkbox by mouse and keyboard, no sideways scroll, no console errors. PDFs with 2 and 3 properties, differences only, a 390px window and the longest records: one page each; at 150% no row is cut. Two property pages and the UK dashboard print exactly as before. Not verified: the print window itself, a real screen reader, a real phone or tablet, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-24: Compare page, slice 5 of 5: phone layout and accessibility
- Built (on the `preview` branch): below 768px, a comparison of two properties at a time (`ComparisonPhoneTable`), with a native picker for each column when there are three (`PropertyPicker`) and a pure rule for which two are shown (`src/lib/shownPair.ts`). All three controls now show on phones. On the property page, the heart and Compare button sit below the city line under 640px. The text shown with 0 or 1 property now mentions Add Property. CLAUDE.md and readme.md updated.
- Accessibility fixes: text links on the Compare page and in its modal are 44px tall below 1024px; the property count is announced as a whole line, also to and from 0; buttons grow instead of cutting off their words when text is enlarged to 200%.
- Known limits: the modals' shared Close button is 40.5px wide on phones (44px tall), left because every modal uses it. Show Differences Only compares two properties on a phone but all of them on paper. The longest names take three lines on a phone, four at 320px.
- Checks: 563 tests (19 new), lint and build pass. Headless Chrome on the production build at 360, 390, 430 and 700: pick, swap, remove, add, another browsing context changing the list, pinned names, Tab order both ways, accessibility tree, contrast, live regions, reduced motion. Also 320px, 844x390, crossing 768px and 200% text. At 1440, 1024 and 768 the full table looks the same as before, and the comparison prints exactly as before. Not verified: a real screen reader, a real phone and its picker, the print window itself, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-24: 44px Close buttons on phones and tablets
- Fixed (on the `preview` branch): below 1024px, Close is now 44x44 in every modal (was 40.5px wide) and in the Filters sheet (was 43 by 24.5px). This resolves the Close button limit in the slice 5 entry. The words and the content below them stay where they were (within 0.5px).
- Checks: 563 tests, lint and build pass. Headless Chrome, old build against new, for all four modals and the Filters sheet at 390, 768 and 1023, and the modals at 1024 and 1440, where nothing changed. Not verified: a real phone, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-27: Copyright line in the footer
- Built: "© 2026 Mohammed Faiz. All rights reserved." in small grey text under the tagline on every signed-in page, the same owner as "Rights and Use" in readme.md. It is not printed, so the comparison PDF stays the same.
- Checks: 564 tests (1 new), lint and build pass. Headless Chrome at 1440, 1280, 768 and 390: the footer is at most 20px taller, the region page still fits a 1440x900 screen without scrolling, and nothing runs off the side. Not verified: a real phone, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-28: Labelled as an unofficial prototype
- Why: Google Safe Browsing flagged the live site as phishing. The likely cause is a login page with Knight Frank's logo and a password field on another domain.
- Built: a notice across the top of both login steps, a line in the greeting bar on every signed-in page and on the printed comparison, "Unofficial Prototype" in every tab title, and a notice for browsers without JavaScript. The demo username, password and code are now shown as text, so the site has no password field. The contact form says nothing is sent.
- Removed because nothing uses them now: `FormError`, `CodeInput`, `digitsOnly`, the form error colours and Forgot Password.
- For Google's review: the Search Console tag in `index.html`, and Googlebot is allowed in `robots.txt`. The noindex header and tag stay.
- Checks: 566 tests, lint and build pass. Headless Chrome at 1440, 768, 390 and 360: both login steps, Back To Login, returning to the page first asked for, and the page without JavaScript. The region page still fits 1440x900 without scrolling, and the comparison still prints on one page. Not verified: the live site, a real phone, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-28: Login design restored, details still fixed
- Built: the demo username and password are back in white bordered boxes, the code is back in six boxes (`DemoCode`), and Forgot Password is back with its "not available in this prototype" message. All of it is still text, so the site still has no field for login details.
- Checks: 567 tests (1 new), lint and build pass. Headless Chrome at 1440, 768, 390 and 360: both login steps, Forgot Password, Back To Login and returning to the page first asked for. Not verified: a real phone, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-28: The demo code is typed again
- Built: the six boxes on `/login/verify` take typing and pasting again, with the error message for a wrong code. The demo code is shown on the page. `CodeInput`, `FormError`, `digitsOnly` and the form error colours are back from history; `DemoCode` is gone. Autofill is off, so a phone never offers a real code from a text message. The username and password are still fixed text. The Forgot Password message now uses the same tinted banner with an icon.
- Checks: 567 tests, lint and build pass. Headless Chrome at 1440, 768, 390 and 360: letters ignored, a wrong code, the right code, and returning to the page first asked for. Not verified: a real phone, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-31: Verify step lines up with the login step
- Fixed (layout only): from 1024px up, both login steps share a minimum height (408px) and a 44px heading, so the heading starts at the same place on both and stays there when a message appears. "Two-Step Verification" fits on one line from 1280px. The shield icon sits above the heading without pushing it down, and lines up with its left edge. The space above Verify is 20px, was 40px. Below 1024px only the icon and that space changed; at 768px the centred form also sits 10px lower as a result.
- Accepted: both steps now scroll vertically by 82px at 1280x680 and 22px at 1024x768 (64px there with the Forgot Password message).
- Checks: 567 tests, lint and build pass. Headless Chrome, old build against new, at 1440x900, 1280x680, 1024x768, 768, 390 and 360: heading positions, spacing, no sideways scroll, Forgot Password, a wrong code, Back To Login, signing in with the demo code, no console errors. Not verified: a real phone, a screen reader, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-31: Back to Regions link on region pages
- Built: a "Back to Regions" link above the title on every region page, always to `/regions`. It is the property page's back link, moved into a shared component (`PageBackLink`); the property page looks and works the same.
- Layout: the content below the link sits 32px lower on desktop and 44px lower below 1024px.
- Known limit: at 1024x768 the expanded assistant's conversation area is 255px tall, was 287px. A normal question and answer still fits. The longest example query and the comparison table already scrolled there, and now scroll 32px more.
- Checks: 573 tests (6 new), lint and build pass. Headless Chrome at 1440x900, 1024x768, 768, 390 and 360: the link from Asia, Europe and the United Kingdom with and without filters, keyboard focus, no sideways scroll, the assistant compact and expanded, and the three back links on the property page, old build against new. Not verified: a real phone, a screen reader, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-31: Loading pulse on property card photos
- Built: while a card's photo loads (region pages and Favourites), its photo area pulses slowly between ivory and stone, 1.6 seconds a pulse, after a 300ms wait so quick loads never flicker. `FadeInImage` has a new optional `loadingLayer` prop, shown until the photo loads or fails; everything else that uses it is unchanged. With reduced motion the area stays still ivory.
- Known limits: if the photo arrives in the middle of a pulse, the stone goes back to ivory at once while the photo fades in. Sorting while photos are still loading can restart the pulse on a card that moves; its entrance does not replay.
- Checks: 579 tests (6 new), lint and build pass. Headless Chrome at 1440 and 390 with held, failed and cached photos, old build against new: the timing, the pulse gone after loading and after a failure, none for cached photos or with reduced motion, no layout shift, no replayed cards on Sort and Show More, and the same HTML on the login, region, property and Compare pages. Not verified: a real phone on a slow connection, a screen reader, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]

## 2026-12-31: Welcome page before the demo login
- Why: after the Safe Browsing flag, visitors should learn what the site is before they see a login form with Knight Frank's logo.
- Built: a public page at `/welcome` with a heading, one paragraph and Continue to Demo; no logo, tagline or fields. `WelcomeGate` sends anyone not signed in there before either login step. The "has seen it" flag is in the session store and is never saved, so a refresh on a login step returns to `/welcome`. The page first asked for is still remembered. Log Out still goes to `/login`.
- Also: a neutral browser tab icon (`public/tab-icon.svg`) replaces the one based on the Knight Frank logo. In a separate commit, the Google verification file moved into `public/`, because from the repo root it was never part of the build.
- Checks: 597 tests (18 new), lint and build pass. Headless Chrome on the production build at 1440, 768, 390 and 360: the full path, direct visits to `/login`, `/login/verify` and `/property/uk-032`, a refresh on each step, Log Out, Back To Login, browser Back and Forward, keyboard focus, no sideways scroll, no console errors. Not verified: the live site, a real phone, a screen reader, Safari and Firefox.
- Tools / model: Claude Code, Claude Opus 5.6
- Approximate time: [fill in]
