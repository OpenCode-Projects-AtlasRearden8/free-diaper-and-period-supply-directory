# Central Indiana Free Essentials Directory

A small, local-first directory of free diaper banks, period-supply pantries, school supply closets, and baby-item resources for Central Indiana families and students. It is built for the week when one essential has to wait, and for the person who is tired of calling five places just to find out that the first one is closed.

Every listing names the **region, eligibility, hours, languages, and privacy steps**. The project also includes a printable pickup checklist, a discreet-contact guide, and a stale-link maintenance routine. It makes no eligibility promises and never claims live stock.

**Source checked:** December 12, 2026. That date means a human checked the linked source pages. It does not mean the shelves are stocked today.

## What is inside

- **14 source-checked listings** across Marion and Johnson counties, plus Central Indiana options.
- **Static HTML directory** with search and need-based filters. No account, no tracking, no cookies.
- **Markdown edition** at `resources.md` for people who prefer plain text or want to print the raw list.
- **Printable pickup checklist** at `guides/pickup-checklist.html`, with checkboxes and a print stylesheet.
- **Discreet-contact guide** at `guides/discreet-contact.html`, with phone, email, and in-person scripts.
- **Stale-link maintenance routine** at `guides/stale-link-routine.html`, including a monthly and quarterly schedule.
- **Offline automated tests** that validate the data, generated pages, local links, guide length, and license.

The directory is information, not an application. We do not run these programs, cannot approve anyone, and cannot promise supplies. Call or check the source page before traveling.

## Usage

From this project folder:

```bash
npm test
```

This rebuilds the site and runs the offline test suite. It needs Node.js 18 or newer and no third-party packages.

```bash
npm run build
```

This regenerates `index.html`, `resources.md`, and the three guide HTML pages from `data/resources.json` and `guides/*.md`.

```bash
npm run serve
```

This starts a local server at `http://localhost:4173`. Open that address in a browser to test the filters, search, quick exit, and print layout.

Optional network check:

```bash
npm run check:links
```

This requests every source URL and reports status codes. A `403` or `429` can mean a site is blocking automated requests, not that the page is gone. It is not part of `npm test`, because the test suite must pass offline.

## Updating a listing

1. Edit `data/resources.json`.
2. Keep the listing `id` stable.
3. Update `lastChecked` to the date you actually checked the source.
4. Run `npm test`.
5. Run `npm run build` if you want to inspect the generated output separately. `npm test` already rebuilds.
6. Commit with a plain message such as `Refresh hours for two pantries`.

The tests check that every listing has region, eligibility, hours, languages, privacy, access, notes, and a source-checked date. See the [stale-link maintenance routine](guides/stale-link-routine.md) for the full verification process.

## Project layout

```text
.
├── index.html                  # generated directory
├── resources.md                # generated Markdown edition
├── data/resources.json         # source of truth for listings
├── guides/
│   ├── pickup-checklist.md     # guide source
│   ├── pickup-checklist.html   # generated printable page
│   ├── discreet-contact.md
│   ├── discreet-contact.html
│   ├── stale-link-routine.md
│   └── stale-link-routine.html
├── assets/styles.css           # local-only styles and print CSS
├── assets/app.js               # search, filters, quick exit, print
├── build.js                    # zero-dependency static builder
├── serve.js                    # zero-dependency local server
├── scripts/check-links.mjs     # optional online source-link check
├── test/site.test.js           # offline validation suite
├── idea.md                     # quality-gate problem statement
├── STATUS.md                   # build, verification, and gaps
└── LICENSE
```

## Privacy and safety notes

- The site stores no searches, no accounts, and no analytics.
- The **Quick exit** button replaces the current tab with a weather search. It does not clear browser history, and the page does not pretend that it does.
- Public organizational phone numbers and emails are listed. Do not add a staff member's personal cell number or home address.
- The directory uses cautious language such as "call to confirm" when a source does not publish an eligibility rule. That is intentional. It is not a guarantee that anyone qualifies.
- If a listing is wrong or a program has closed, fix or remove it rather than leaving a dead link up. Use `npm test` before committing.

## Verification

The offline suite checks:

- all required listing fields and categories;
- unique IDs and HTTPS source URLs;
- generated HTML and Markdown include every listing;
- local HTML, script, style, and anchor links resolve;
- local Markdown links resolve;
- three guides contain at least 3,000 words total;
- the printable checklist has real task checkboxes and print CSS;
- README usage commands and the required MIT copyright line;
- no unfinished markers in the published content;
- no browser storage, analytics, or remote font dependency in the directory.

Run `npm test` to repeat the verification.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

Built and maintained by **Asdale Dynamics, LLC**. The directory is a free community resource; the code and written guides may be reused under the MIT license.
