# STATUS

## What was built

A local-first Central Indiana free-essentials directory with **14 source-checked listings**:

- 7 diaper resources
- 3 period-supply resources
- 3 school supply resources
- 7 baby-item resources

Some listings cover more than one need.

The project includes a static HTML directory with search, category filters, a quick-exit button, and no tracking. It also includes a generated Markdown edition, a printable pickup checklist, a discreet-contact guide, and a stale-link maintenance routine. All content lives in the repository. There are no third-party runtime dependencies.

## How to run it

From this folder:

```bash
npm test
npm run serve
```

Open `http://localhost:4173` after starting the server.

Other commands:

```bash
npm run build
npm run check:links
```

`npm test` rebuilds the generated files and runs the offline test suite. `npm run check:links` is optional and needs network access.

## Verification results

- `npm test`: passed. 10 tests passed, 0 failed. The suite checks listing fields, categories, unique IDs, HTTPS source URLs, generated HTML and Markdown, all local links and anchors, guide length, printable-checkbox markup, README usage commands, LICENSE text, unfinished markers, and local-first behavior.
- Guide length: 1,802 words in the pickup checklist, 2,166 in the discreet-contact guide, and 2,355 in the maintenance routine. Total: 6,323 words.
- Build: `node build.js` generated `index.html`, `resources.md`, and three guide HTML pages from 14 listings.
- Local server smoke test: `/`, `/guides/pickup-checklist.html`, and `/resources.md` each returned HTTP 200. The index title rendered correctly.
- Headless Chrome rendering: desktop and 390px mobile screenshots rendered correctly; the printable checklist also generated a 6-page print-to-PDF with its print styles applied. Browser-added page headers can be turned off in the print dialog.
- Headless Chrome interaction check: initial view showed 14 listings; the period-supplies filter showed 3; searching "pink" inside that filter showed 1; a no-match search showed 0 with the empty state visible; resetting restored 14.
- JavaScript syntax: `node --check` passed for the build script, server, browser script, and link checker.
- Source-link check: 14 unique URLs checked. 13 returned HTTP 200 or 202. `archindy.org/birthline` returned HTTP 403 to the automated request because of its bot protection; its published content was reviewed, but it should be opened manually in a browser when the listing is next updated.
- No secrets, API keys, analytics, remote fonts, or personal contact details were added. The listed phone numbers and emails are public organizational contacts.

## Known gaps

- The directory does not track live stock. A source-checked date is not a guarantee that a size or product is on the shelf.
- Hours, eligibility, language access, and privacy procedures can change between checks. The test suite validates structure, not the outside world.
- Some programs do not publish language help or income rules. The listings say so rather than inventing details.
- The Midnight Riot Pink Box listing relies on a 2025 Mirror Indy report. Community-maintained boxes change quickly; check Midnight Riot's current social media before making a special trip.
- Indy Hygiene Hub's official pantry page and some event pages have shown different addresses. The listing tells readers to confirm before driving.
- The external link checker treats HTTP 403 and 429 as blocked rather than dead. It is a maintenance aid, not proof that a page is accurate.
- Automated tests do not exercise the search/filter JavaScript in a DOM. A headless Chrome render, a manual headless-Chrome filter/search interaction check, and the local server smoke test passed, and the browser script passed a syntax check.
- Scope is Central Indiana, with an emphasis on Marion and Johnson counties. It is not a statewide or national directory.
- The project is not legal, medical, or benefits advice, and it cannot approve anyone for a program.

## Next maintenance action

Run the monthly five-listing source check described in `guides/stale-link-routine.md`. Start with the oldest `lastChecked` entries, then verify the Birthline page manually in a browser because its site blocks automated requests.
