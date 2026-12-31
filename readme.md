# Knight Frank Global Investment Portal (Prototype).

[![Netlify Status](https://api.netlify.com/api/v1/badges/e19d2ae6-8ff3-49c5-865a-8f53df4b4c08/deploy-status)](https://app.netlify.com/projects/kf-project/deploys)

A working prototype of a global real estate investment portal for institutional investors, built for the Knight Frank AI Intern Technical Challenge.

> **Unofficial prototype.** This is not a Knight Frank website, and it never asks for real login details.

> UK listings are real and come from a Knight Frank brochure (October 2024). All other property data in this prototype is **fictional sample data**. The interface labels which is which.

**Live demo:** https://kf-project.netlify.app  
**Demo login:** select Continue to Demo on the welcome page. The demo username and password are already filled in. Select Login, then enter the demo code 482913.

---

## The Idea

Institutional investors don't browse property, they screen deals. The portal is built around one journey:

**Screen → Shortlist → Compare → Request access**

- Cards lead with yield, net income and price, the numbers investors screen on
- Region and asset class can be switched from anywhere without returning to the homepage
- A conversational assistant turns plain-English questions into filters on the live dataset
- The interface is deliberately calm and restrained, not a consumer property site

## Features

| Feature | Status |
|---|---|
| Welcome page before the login, saying what the site is | Built |
| Branded demo login page with simulated authenticator step | Built |
| Global landing page with 8 regions | Built |
| Asset class navigation (7 categories) | Built |
| Property listing cards | Built |
| Persistent navigation for switching region, country and asset class | Built |
| Search and filters (price, yield, tenure, income, size) | Built |
| AI assistant (rule-based, natural language to filters) | Built |
| Property detail page | Built |
| Compare side by side, in the assistant | Built |
| Compare page | Built |
| Favourites (saved in this browser only) | Built |
| Recently viewed | Not built |
| Mock IM download, NDA request and enquiry flow | Built |
| Responsive tablet and mobile layout | Built |
| Map view | Stretch, not built |
| Recommended for you | Stretch, not built |

## Tech Stack

- **React + TypeScript** built with **Vite**
- **Tailwind CSS** and **shadcn/ui** for the interface
- **React Router** for navigation
- **Static JSON** dataset, filtered in the browser
- **localStorage** for the demo session and favourites
- **Netlify** for static hosting, with no backend and no API keys

### Why This Stack

The portal is a logged-in, client-side app with a small dataset, so server rendering and a database would add complexity without adding value. A static Vite build is fast to develop, simple to deploy and easy to explain.

## AI Assistant

The assistant is a rule-based proof of concept, not a live language model. It simulates conversational search against the sample dataset, and the interface says so. It works in two steps:

1. **Understand:** a rule-based parser (`parseQuery`) converts the question into structured filters, for example `{ region, assetClass, minYield, maxPrice, tenure }`. It runs in the browser, so there is no backend and no API key.
2. **Answer:** the filters run against the dataset in the browser, and the results appear as cards. Comparison questions return a side-by-side table.

`parseQuery` is a single function, so a real language model could replace it later without changing the interface.

Example questions it handles:

- "Show me all logistics assets in Europe yielding above 6.5%"
- "What hotels are available in the Middle East below AED 500 million?"
- "Compare the three highest-yielding office assets in the UK"

## Getting Started

```bash
npm install
npm run dev
```

Other commands: `npm run build` (production build), `npm run lint` and `npm test`. No environment variables or API keys are needed.

## Project Structure

```
src/
  components/     Reusable UI (cards, filters, navigation, chat panel)
  pages/          Welcome, Login, Landing, Listings, PropertyDetail, Favourites
  data/           properties.json (sample dataset)
  lib/            Filtering logic, formatting helpers, assistant parser
  store/          Session, favourites and assistant state
```

## Data

`src/data/properties.json` holds the sample properties, covering all eight regions and six asset classes. Each record includes name, city, country, region, asset class, size, net income, yield, asking price, tenure, description and highlights. Where Knight Frank's dataset is used, fictional additions are marked as sample data.

## Deployment

The project deploys to Netlify from GitHub.

- Build command: `npm run build`
- Publish directory: `dist`
- No environment variables or secrets
- A `_redirects` file in `public/` routes all paths to `index.html` so client-side routing works on refresh

## Design Principles

Clean · Sophisticated · Visual · Concise · Intuitive · Branded

Black as the structural colour on warm neutral greys (Knight Frank green is deliberately not used, by client decision), with red used only as a small accent, generous white space, strong imagery and a clear data hierarchy.

## Key Decisions

1. **Yield, income and price lead every card**, because that is how investors screen.
2. **Compare is a first-class feature**, because shortlisting is the real decision step.
3. **The assistant filters real data** rather than only chatting, so answers are checkable.
4. **Simplest stack that meets the brief**, so time goes into product quality.

## Not Built, and Why

- Real authentication and a database: out of scope for a prototype
- Admin back-office: described in the technical note rather than built
- E-signature NDA integration: shown as a mock user journey

## What I'd Build Next

- Real authentication with per-client branding and relationship manager details
- Database-backed properties and an admin interface for Knight Frank
- Secure, permissioned access to IMs and NDAs
- Personalised recommendations from saved properties, searches and mandate
- Portfolio and client activity views

## Build Log

- **Hours spent:** Approximately 31 hours to date, over six days (16 to 21 December 2026). This is an estimate. The final total is confirmed at submission.
  - Planning and early build: about 3 hours on 16 December, then a full day on 17 December.
  - Build and polish: about 1.5 hours on 18 December, then 19 and 20 December.
  - Data, favourites and documentation: 21 December.

  The commit history records when work was committed, not hours worked.
- **AI tools used:**
  - Claude (chat), [confirm models used]: planning, design decisions, writing and reviewing prompts, reviewing plans and diffs, writing the sample data, and drafting documentation.
  - Claude Code in Visual Studio Code, [confirm models used]: all code edits, unit tests and git commits, working from written prompts in short plan-then-build slices.
  - Headless Chrome (scripted checks): photo loading, layout shift, page titles and example queries on a local production build.
  - Vitest and oxlint for tests and linting. Netlify for hosting.
- **Where AI was used:**
  - Planning and review: the scope, the build order and each slice's plan were drafted with Claude and reviewed by me before any code was written.
  - Code: Claude Code wrote the React, TypeScript and Tailwind code, the filter engine, the rule-based query parser and the tests. I reviewed each plan and report, and I tested the result in the browser and on a phone.
  - Data: the 48 UK records are real Knight Frank brochure data from October 2024 [confirm how this was extracted]. The 47 other records are fictional sample data written with Claude, including the advisors, and are labelled as sample data in the footer and on every property page.
  - The assistant: it is a rule-based parser, not a language model. AI helped write it, but nothing in the running app calls an AI service.
  - Decisions that were mine: the brand rules and colours, the scope and what not to build, choosing the set of stock photographs (AI then matched them to records by file name and property name only, without viewing them), the demo credentials, and the final checks.
  - Where AI was not used: the brand guide (Knight Frank's own), the choice of photographs, and the decision to stop adding features before submission.

  Photograph credits are listed in docs/image-credits.md.

## Rights and Use

Copyright (c) 2026 Mohammed Faiz. All rights reserved.

This repository and the live prototype were created for the Knight Frank AI Intern
Technical Challenge and are shared for evaluation only. No licence is granted to copy,
reuse, redistribute, or use any part of the code, data, or content to train or fine-tune
machine learning or AI models, without written permission.

Third-party material is not covered by any permission given to the author and remains
the property of its owners: the Knight Frank name, logos and brand assets, the brochure
data and photographs supplied by Knight Frank, and the stock photographs listed in
docs/image-credits.md.

Properties outside the UK are fictional sample data.