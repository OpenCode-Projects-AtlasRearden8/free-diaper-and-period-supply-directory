# Free Essentials Indy

A small, local-first directory of free diaper banks, period-supply pantries, school supply closets, and baby-item resources for Central Indiana families and students. It is built for the week when one essential has to wait, and for the person who is tired of calling five places just to learn that the first one is closed.

Every listing names the **region, eligibility, hours, languages, and privacy steps**. The project also includes a printable pickup checklist, a discreet-contact guide, and a stale-link maintenance routine. It makes no eligibility promises and never claims live stock.

**Source checked:** December 12, 2026. That date means a human opened the linked source pages. It does not mean the shelves are stocked today.

## At a glance

- **14 source-checked listings:** 12 in Marion County, one in Johnson County, and one regional clothing program.
- **20 category tags:** 7 diaper resources, 3 period-supply resources, 3 school supply resources, and 7 baby-item resources. Some listings cover more than one need.
- **Three practical guides:** a printable pickup checklist, a discreet-contact guide, and a stale-link maintenance routine.
- **No runtime dependencies:** Node.js 18 or newer is enough to build, test, and serve the project.
- **No accounts, analytics, cookies, saved searches, remote fonts, or third-party scripts.**

The directory is information, not an application. We do not run these programs, cannot approve anyone, and cannot promise supplies. Call or check the source page before traveling.

## Who this is for

- A parent deciding between diapers and a bus pass.
- A student who needs period supplies or school supplies without a classroom announcement.
- A caregiver looking for baby clothing, a layette, or a little free pantry.
- A caseworker, teacher, librarian, or neighbor helping someone find the next practical step.

The tone is meant to be calm and direct. A listing is a starting point, not a test of whether someone deserves help.

## Start here

- **Need diapers?** Filter by **Diapers**. Start with Mary Rigg, Indiana Diaper Source, St. Luke's, or a no-contact pantry if privacy is the priority.
- **Need period supplies?** Filter by **Period supplies**. The Midnight Riot Pink Box is the most discreet option; confirm it is stocked before a special trip.
- **Need school supplies?** Filter by **School supplies**. Some programs require a teacher, school, or caseworker referral; the eligibility line says which.
- **Need baby items?** Filter by **Baby items**. Clothing programs, layettes, and little free pantries have different intake rules.
- **Need help right now?** Call or text **2-1-1** (866-211-9966) or text your ZIP code to **898-211**. Indiana 211 is free and confidential.
- **Worried about privacy?** Read the [discreet-contact guide](guides/discreet-contact.md) before you call or visit.

## What is inside

- **Static HTML directory** at `index.html` with search, need-based filters, a quick-exit link, and no tracking. It works from a local server or as a plain file.
- **Markdown edition** at `resources.md` for people who prefer plain text, screen readers, email, or printing the raw list.
- **Printable pickup checklist** at `guides/pickup-checklist.html`, with real checkboxes and a print stylesheet.
- **Discreet-contact guide** at `guides/discreet-contact.html`, with phone, email, in-person, and student-specific scripts.
- **Stale-link maintenance routine** at `guides/stale-link-routine.html`, with a monthly, quarterly, and emergency correction process.
- **Offline automated tests** that validate the data, generated pages, local links, guides, license, and local server behavior.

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

You can also open `index.html` directly from the folder. The directory, filters, guide links, and local assets all work without a server. A local server is useful when you want to test the security headers, Markdown content type, and 404 behavior.

Optional network check:

```bash
npm run check:links
```

This requests every source URL in `data/resources.json` and reports status codes. A `403` or `429` can mean a site is blocking automated requests, not that the page is gone. It is not part of `npm test`, because the test suite must pass offline.

## Updating a listing

1. Edit `data/resources.json`.
2. Keep the listing `id` stable; it is used for the card anchor and Markdown link.
3. Check the official source page, then update `lastChecked` to the date you actually checked it.
4. Use the public organization phone and email only. Do not add a staff member's personal cell number or home address.
5. Run `npm test`.
6. Run `npm run serve` if you changed layout, search behavior, or print styles.
7. Commit with a plain message such as `Refresh hours for two pantries`.

The data fields are:

```text
id, name, categories, region, county, address, phone, email, url,
eligibility, hours, languages, privacy, access, notes, lastChecked
```

`phone` and `email` may be empty when the organization publishes neither. `mapQuery` is optional; use it to point Directions at one main site, or set it to an empty string for a multi-site listing that should not have a single map link.

Do not copy hours from a search result snippet. Open the source. If the page is vague, say that it is vague. "No income test is published; call to confirm" is more honest than an invented rule.

## Source and privacy policy

- The source link is the organization's own page whenever possible. A news article is labeled as a news source in the listing notes.
- A `lastChecked` date is a page-review date. It is not a live inventory, eligibility decision, or promise that a program is open.
- External links use `rel="noopener noreferrer"`, and pages set a `no-referrer` policy, so source sites do not receive the directory URL.
- The **Quick exit** link replaces the current tab with a weather search. It works without JavaScript, but it does not clear browser history, and the site does not pretend that it does.
- The local server sends a restrictive Content Security Policy, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, and `Permissions-Policy` headers. A different host may need its own configuration.
- The site lists public organizational contacts. It does not collect visitor names, addresses, searches, or documents.

## Accessibility and printing

- Pages use a skip link, visible keyboard focus, semantic headings, native search input, and `aria-live` result counts.
- Filters are grouped and expose `aria-pressed`; every listing remains readable if JavaScript is unavailable.
- The printable checklist uses real task markup and a print stylesheet. Browser-added headers and footers can be turned off in the print dialog.
- The layout was checked at desktop and 390px mobile widths with no horizontal overflow.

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
├── assets/
│   ├── styles.css              # local-only styles and print CSS
│   ├── app.js                  # search, filters, quick exit, print
│   └── favicon.svg             # local favicon
├── build.js                    # zero-dependency static builder
├── serve.js                    # zero-dependency local server
├── scripts/check-links.mjs     # optional online source-link check
├── test/site.test.js           # offline content and link validation
├── test/server.test.js         # local server behavior
├── idea.md                     # quality-gate problem statement
├── STATUS.md                   # build, verification, and gaps
└── LICENSE
```

## Verification

The offline suite checks:

- required listing fields, allowed categories, unique IDs, HTTPS source URLs, and source dates;
- generated HTML and Markdown include every listing and matching filter counts;
- local HTML, script, style, favicon, and anchor links resolve;
- local Markdown links resolve;
- three guides contain at least 3,000 words total;
- the printable checklist has real task checkboxes and print CSS;
- README usage commands and the required MIT copyright line;
- no unfinished markers in the published content;
- no browser storage, analytics, remote fonts, or remote scripts in the directory;
- the local server serves pages, supports HEAD, rejects path traversal, returns 400 for malformed paths, and stays running afterward.

Run `npm test` to repeat the offline verification. The online link check is separate.

## Known limits

- The directory does not track live stock, wait times, or same-day closures.
- Some organizations do not publish language help, income rules, or repeat-visit limits. The listings say so instead of guessing.
- The Midnight Riot Pink Box listing relies on a 2025 Mirror Indy report; community-maintained boxes change quickly.
- The Birthline source blocks automated requests with HTTP 403, so it must be checked manually in a browser.
- Most listings are in Marion County. This is not a statewide or national directory.
- This is not legal, medical, or benefits advice, and it cannot approve anyone for a program.
- This project is not affiliated with the organizations listed.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

Built and maintained by **Asdale Dynamics, LLC**. The code and written guides may be reused under the MIT license. Program names, hours, and linked source material belong to the organizations that publish them; verify before reuse.
