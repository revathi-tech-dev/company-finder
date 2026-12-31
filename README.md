# Company Finder

Helps CAs, lawyers and business owners find the right company among 600 made-up companies, without picking a look-alike by mistake.

- Live site: https://company-finder-fawn.vercel.app/
- Code: https://github.com/revathi-tech-dev/company-finder

## Built with
React, TypeScript, Vite, Papa Parse, plain CSS and Vitest.

## Features
- Search by current name, old name or company number (full, or part of it from 6 characters)
- Handles spelling mistakes, extra spaces, punctuation and "Pvt Ltd"
- Says why each result matched
- State and status filters, with help when they hide every match
- Related-company details, copy buttons, shareable search link and "Show more"

## Avoiding the wrong company
Cards warn about identical names, and about names that differ only by "Private", "Limited" or "India", with differences highlighted.
Compare a card with all its look-alikes, or select any two companies to see them side by side.

Cards also warn when an old name clashes with another company's current name.
Comparisons count matching and differing fields and can show differences only.
An "About this data" panel on the start screen is calculated from the CSV.

## Screenshots
![Search results](docs/desktop.png)
![Comparison on a phone-sized screen](docs/compare-mobile.png)

## Run it
    npm install
    npm run dev
    npm test
    npm run build
    npm run lint

## Structure
    public/companies.csv   company data
    src/data/              loading and validating the CSV
    src/search/            search, filters, links, look-alikes
    src/components/        result card and comparison table
    tests/                 automated tests

## Tests
24 of 24 automated tests, the build and lint passed on 30 December 2026.
The tests cover search, filters, links and data checks, not the screen itself.

## What the AI got wrong
- The loader did not check the file. A missing CSV showed "17 companies loaded".
- A partial code edit broke the page. Replacing the whole file fixed it.
- "blue peak foods" found nothing, and similar names had no warning.
- The first comparison table was cut off on narrow screens.

## Limitations
- A mistyped company number is never guessed.
- Very short searches return many results.
- Similar-name warnings appear on many of these records.

## Demo video
[Watch the demo](https://drive.google.com/file/d/16RN1t-bPd4XE1iQZcR61GeHEMwOqAgfY/view?usp=sharing)
## User testing

- Tester: Roshini (friend)
- What she did: opened the live site and tried the company search.
- Her comment: "It's working fine."
- Issues reported: none
- Changes made: none
