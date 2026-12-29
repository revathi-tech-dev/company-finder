# Company Finder

Helps CAs, lawyers and business owners find the right company among 600 made-up companies.

Live site: PASTE_YOUR_LINK

## Run it
    npm install
    npm run dev
    npx vitest run

## Features
- Search by name, old name or full company number
- Handles spelling mistakes, extra spaces and "Pvt Ltd"
- Shows why each result matched
- Warns about same and similar names, and highlights differences
- State and status filters, with help when they hide every match
- Shareable search link and "Show more"

## How it fits together
```mermaid
flowchart LR
  CSV[companies.csv] --> Load[loadCompanies]
  Load --> App
  App --> Search[searchCompanies]
  App --> Card[ResultCard]
  Card --> LookAlikes[findLookAlikes]
```

## Decisions
- No backend: 600 records can be searched in the browser.
- Exact matches rank above partial matches and close spellings.
- Similar names ignore "Private", "Limited" and "India".
- Plain CSS to keep the setup small.

## What the AI got wrong
- The loader did not check the file. A missing CSV showed "17 companies loaded". I added a column check.
- A partial code edit broke the page. Replacing the whole file fixed it.
- "blue peak foods" found nothing, and same-name warnings missed similar names. Both are fixed and tested.

## Limitations
- Partial company numbers are not supported.
- Very short searches return many results.
- Similar-name warnings appear on many of these records.