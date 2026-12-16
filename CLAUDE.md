# Knight Frank Global Investment Portal (prototype)

A working prototype of a global real estate investment portal for institutional
investors, built for Knight Frank's AI Intern Technical Challenge.
Primary device: desktop. Tablet and mobile should also work.

All property data is FICTIONAL SAMPLE DATA unless Knight Frank supplies a dataset.
Sample data must be labelled in the UI (footer and property detail page).

This is a prototype, not a production system. Prioritise intelligently, do not
over-engineer, and cut scope before quality.

## Stack
- React + Vite + TypeScript (strict mode)
- Tailwind CSS + shadcn/ui, lucide-react for icons
- React Router (client-side routing)
- Zustand for app state, persisted to localStorage (session, favourites, compare, recently viewed)
- Static JSON dataset at `src/data/properties.json`, filtered client-side
- One Netlify Function (`netlify/functions/assistant.ts`) for the AI assistant
- Hosting: Netlify. `public/_redirects` contains `/* /index.html 200`
- Secrets: `ANTHROPIC_API_KEY` only in Netlify env vars and a git-ignored `.env`. Never in front-end code.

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
- `--kf-green`: #064F50 (Pantone 7476 C, RGB 6/79/80). This is a deep teal-green, not a forest green.
- `--black`: #000000
- `--white`: #FFFFFF
- Derived neutrals (NOT in the guide, chosen for UI only; replace if Knight Frank supplies a
  full palette): `--ink` #1A1A1A, `--muted` #5B6470, `--border` #E3E6EA, `--surface` #F5F6F6,
  `--kf-green-hover` #043C3D.

How colour is used:
- Green is the structural brand colour: header, primary buttons, key figures, active states,
  dark section backgrounds (with white text).
- Red is an accent, never a surface. Do NOT use solid red backgrounds, large red blocks or red
  buttons. Allowed uses:
  - the Knight Frank logo (always red; white or black version only where red is unsuitable,
    e.g. on dark green use the white logo)
  - the red full stop on the tagline and in occasional headings (max 3 red full stops per page)
  - highlighting a word or phrase in a sub-heading or quote
  - the Knight Frank name inside copy (sparingly)
  - advisor / staff names (always red)
  - rare emphasis such as a "Confidential" tag
- Never put red text on green (poor contrast). Red text on white is fine.
- No gradients. No bright success or error colours; use muted tones.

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
- Use the supplied logo files in `public/brand/` (red, white and black versions). Do not redraw
  or recolour the logo or its device.
- If no logo file is present yet, use a plain text wordmark as a placeholder and mark it with a
  `TODO: replace with official logo` comment.
- Clear space around the logo: at least 2/3 of the brandmark's height on every side.
- Tagline: "Connecting people & property, perfectly." followed by a RED round full stop.
- Vision line, usable on the login page: "Partnership. Integrity. Prosperity."

Style rules:
- Generous white space, disciplined grid, 4px radius, thin borders, shadows only on hover.
- Photography does the visual work. Cards lead with metrics, not marketing text.
- One primary button per view. Everything else is secondary or text-only.

## Copy and formatting rules (from the brand guide)
- Headings and labels use Title Case, never UPPERCASE (no `text-transform: uppercase`).
- Never abbreviate Knight Frank to "KF" in any user-facing text. (Internal code, file names and
  property IDs may use `kf`, but never display them.)
- Area units are "sqm", lowercase, with a space after the number: "58,000 sqm". Never "m2" or "m²".
- Phone numbers use the international format with no (0): "+971 4 123 4567".
- Web addresses are lowercase with no "www" and no capitalised names: "knightfrank.com".
- Use British English spelling (Knight Frank is a UK-headquartered firm).

## Screens (core scope)
1. Login: branded, demo credentials shown in a small note, error and loading states.
   Tagline and vision line at the foot.
2. Region landing: 8 region tiles (Asia, Australia, Europe, UK, USA, Africa, Middle East,
   Rest of the World) with opportunity counts.
3. Listings: persistent top bar with Region, Country and Asset Class switchers; left filter
   rail (sheet on mobile); active filter chips; sort; visual property cards.
4. Property detail: image gallery, key metrics strip, summary, highlights, advisor (name in red),
   sticky action panel (Download Investment Memorandum, Request Access / Sign NDA, Speak to
   Knight Frank) with simple mock modals.
5. AI assistant: docked side panel that turns questions into filters and updates the listings.

Stretch (only after core is solid, in this order): favourites, compare, recently viewed,
recommended for you, map view. Admin back-office is NOT built; describe it in the tech note.

## Data and domain rules
- Types live in `src/types/`. Property fields: id, name, region, country, city, coordinates,
  assetClass, subType, sizeSqm, netIncome, yieldPct, askingPrice, currency, askingPriceUSD,
  tenure, leaseYearsRemaining, occupancyPct, waultYears, summary, highlights, images, advisor,
  confidential, isSampleData.
- Asset classes: Industrial, Logistics & Data Centres; Retail; Offices; Hotels; Mixed Use; Other.
  "All" is a UI filter, not a data value.
- Display prices in local currency. Filter and sort on `askingPriceUSD` so cross-currency
  comparisons are consistent. Format with `Intl.NumberFormat`.
- Yield is net initial yield in percent, e.g. 6.6. Net income is annual, local currency.
- Confidential properties show a limited view until "access" is requested (mock flow).

## Navigation and state
- Region, country, asset class, filters, sort and search text live in URL query params,
  so switching is instant, shareable and survives refresh and back/forward.
- Zustand holds only things that are not in the URL: session, favourites, compare list,
  recently viewed.
- The persistent top bar appears on all authenticated pages. Changing a selector must
  never lose the other active filters unless they no longer apply.

## AI assistant
- The LLM turns a user question into a structured filter object (region, country, assetClass,
  min/max price, min/max yield, tenure, min income, size, sort, intent: search | compare).
  It does not invent properties and does not answer from memory.
- The Netlify Function calls the model, validates the JSON, and returns it. The filter
  is applied in the browser by the same pure functions used by the filter UI.
- Filtering logic lives only in `src/lib/filters.ts`. The filter UI and the assistant both use it.
  Do not duplicate it.
- A rule-based fallback parser (`src/lib/fallbackParser.ts`) handles the example queries
  if the API fails or times out, so the demo never breaks.
- Model: Claude Haiku 5.5 in the app. Move to Sonnet 5.5 only if it misreads the brief's example queries.
- The assistant must show what it understood (filter chips) so the user can correct it.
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

## Commands
- `npm run dev` start locally
- `npm run build` production build
- `npm run lint` lint
- `netlify dev` run with the Netlify Function locally (needs `.env`)

## Not building (document in the tech note)
Production authentication, real IM/NDA signing, back-office admin, real payments,
real-time data, multi-user accounts. Login uses demo credentials only.
