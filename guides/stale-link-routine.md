# Stale-Link Maintenance Routine

A stale listing is not a small inconvenience. It can send a parent across town on a bus with a toddler, only to find a locked door. It can send a student to a church basement that stopped distributing supplies two years ago. It can make someone who finally worked up the courage to ask for help decide not to try again.

This directory is deliberately small. That makes it possible to keep it honest. The routine below is designed for one maintainer with about 30 minutes a month and one longer pass each quarter. It does not require a content team, a database, or a paid link-monitoring service.

> **The standard:** a "source checked" date means a human opened the organization's page and checked the listed fields. It does not mean the shelves are stocked today. Never present it as a live inventory.

## What counts as verified

There are three different claims, and they should not be mixed.

**Source checked.** The official page loads, the program still exists, and the listing's address, hours, eligibility summary, languages, and privacy line still match the source.

**Phone checked.** A person at the program confirmed the current schedule or intake rule. Record who you spoke with and the date in the commit message or an internal note.

**Stock checked.** The program confirmed the exact size or product is available today. This directory does not make stock claims. It should not start.

If a link is dead but the program is clearly active, mark the listing as needing a new source rather than deleting it immediately. If the program has closed, remove it and note the closure in the commit message.

## The monthly pass: 30 minutes

Do this on the same day each month, if possible. A calendar reminder is enough. The goal is to catch obvious breakage, not to rewrite the directory.

1. Open the directory and scan the source-checked dates at the bottom of the cards. If every date is the same, start at the top and work down.
2. Pick five listings. Five is enough. Do not try to do all of them in one sitting.
3. Open the official source link for each listing.
4. Check the address, hours, eligibility summary, languages, and privacy line against the listing.
5. Run the offline test suite after any edit.
6. Commit the update with a plain message such as `Refresh five source checks`.
7. Note any listing that needs a phone call next month.

A five-listing pass takes about 20 minutes when the pages are clear and longer when a site has moved. That is normal. The point is consistency, not speed.

## The quarterly deep pass: 90 minutes

Once every three months, review every listing. This is where you catch the problems that a quick page check misses.

### 1. Check the link

Open the URL in a private browser window. A page that loads for you may fail for someone else because of a cached login or a cookie wall. If the page is a social media post, a PDF, or a news article, ask whether it is still the best source. Prefer the organization's own page when one exists.

### 2. Check the phone number

Call the main number. You do not need to pretend to be a client. A simple message works: "Hi, I maintain a small community resource directory. Can you confirm your current hours and whether the diaper pantry is still open to families?"

If the number is wrong, search the organization's official site or a recent government listing. Do not copy a number from a random directory. If you cannot confirm the number, mark the phone field as unavailable rather than guessing.

### 3. Check the address and entrance

Look for a moved location, a new suite number, a different church, or a changed entrance. Entrance details matter for privacy. A listing that says "use the main lobby" when the program now uses a side door is not fully accurate.

### 4. Check the eligibility summary

This is the easiest field to get wrong. Programs change income limits, service areas, age ranges, referral requirements, and documentation rules. Read the current page. If the page is vague, write that it is vague. "No income test is published; call to confirm" is more honest than an invented rule.

Do not turn a program's self-description into a promise. "Serves families in need" is not the same as "every family qualifies." Keep the wording cautious.

### 5. Check hours and seasonal schedules

A monthly pantry may skip a holiday. A school supply program may run only in July and August. A church may close for a week in December. If the source shows a seasonal schedule, include that in the hours field.

Do not publish a one-time event as a year-round resource. If a program is event-based, either describe it as seasonal or leave it out. A directory that mixes permanent services with expired events trains people not to trust it.

### 6. Check language access

Look for a Spanish page, a language line, or a statement about interpretation. If the source does not mention it, say that it is not published. Do not assume that a bilingual website means bilingual staff. Do not assume that a phone menu with Spanish means the pantry can explain an intake form in Spanish.

### 7. Check the privacy line

Ask whether the program now requires an appointment, a QR registration, a photo ID, or a referral. Ask whether the entrance has changed. If the program describes a private waiting area, a drive-through, or a discreet door, update the privacy line. If the source is silent, say what is known and what is not.

### 8. Check the category

A diaper bank may add period products. A school supply closet may start serving teachers only. A baby-item exchange may stop accepting car seats. Update the categories and the notes. Do not leave a listing in a category just because it was there before.

## The commands

The project has no runtime dependencies. From the project folder:

```bash
npm test
```

This rebuilds the site and runs the offline test suite. It checks the resource data, required fields, generated files, local links, guide length, README usage commands, and the LICENSE line. It does not use the internet.

```bash
npm run build
```

This regenerates `index.html`, `resources.md`, and the three guide HTML pages from the Markdown and JSON sources. The generated files are part of the project; do not edit them by hand.

```bash
npm run check:links
```

This optional command uses the network to request every source URL in `data/resources.json`. It reports the status code and final URL. A `403` or `429` can mean the site is blocking automated requests, not that the page is gone. Open those links by hand. This command is not part of `npm test` because the test suite must pass offline.

```bash
npm run serve
```

This starts a local static server at `http://localhost:4173`. Use it to check the filters, search, print layout, and mobile view before committing.

## Editing the data

All listing content lives in `data/resources.json`. Each entry has a stable `id`, a name, categories, region, county, address, public contact information, a source URL, eligibility, hours, languages, privacy steps, access notes, and a `lastChecked` date.

When you edit:

- Keep the `id` stable after publication. It is used for the card anchor.
- Use the organization's public phone number and public email. Do not add a staff member's personal cell number or home address.
- Make the eligibility field a summary, not a legal determination.
- Keep the privacy field practical. Describe what a person can ask for, not what the program guarantees.
- Use a real clock time and a real day. Avoid "call for hours" as the only hours field unless the program truly publishes no schedule.
- Set `lastChecked` to the date you actually opened the source.
- Add a note when the source is a news article or a social post rather than the organization's own page.

After an edit, run `npm test`. If the test fails, read the failure before changing the test. The test is there to catch missing fields and broken local links.

## Contact template

Use a short, plain message. Do not ask the program to do unpaid data entry.

**Email subject:** Quick verification for a community resource directory

"Hello,

I maintain a small, free directory of Central Indiana diaper, period, school supply, and baby-item resources. I am writing to confirm the information we list for your program:

- Current address and entrance
- Current hours or distribution schedule
- Who can receive supplies and what documentation is required
- Whether language help is available
- The best public phone number for questions

If it is easier, you can reply with a link to your current program page. I will update the listing and note the date. Thank you for the work you do.

[Your name]
[Project name]"

If you are contacting a program about a privacy detail, be specific: "We currently tell people they can ask to wait in their car. Is that still possible?" Do not ask them to certify a broad promise.

## Handling common changes

### The page moved

Find the new official page. If the old URL redirects, use the final URL. If the new page has less information than the old one, keep the listing but mark the fields that are no longer confirmed. Update the source link and the checked date.

### The phone number is disconnected

Search the organization's official site and social profiles. Call a related main number if one is listed. If you cannot confirm a working public number, remove the phone field and add "phone not confirmed" to the notes. Do not leave a dead number in the primary contact spot.

### The program closed

Remove the listing. In the commit message, write `Remove closed pantry: [name]`. If the closure is temporary, keep the listing only if the organization says it will reopen and gives a date. Otherwise, move it out. A wrong listing is worse than a missing one.

### The program changed eligibility

Update the eligibility summary and the notes. If the change is significant, add a short note such as "Now requires a referral" so a reader does not rely on an old screenshot. Do not bury the change in a generic "rules may apply" line.

### The program is event-based

If it is a recurring annual event, either label it clearly as seasonal or remove it from the year-round directory. A separate seasonal note is better than a listing that looks permanent.

### The source is a news article

News articles are useful for a launch or a change, but they age quickly. Prefer the organization's page. If the article is the only source for a public box or a new program, say so in the notes and check it more often. If the article is more than a year old and there is no current confirmation, downgrade the listing or remove it.

## Privacy review

Every quarterly pass should include a privacy check. Read each privacy line as if you were the person using it.

- Does it tell the reader whether to call, register, drive through, or walk up?
- Does it explain what to bring without demanding unnecessary documents?
- Does it mention a private entrance, a car wait, or a discreet option when one exists?
- Does it avoid promising confidentiality that the program has not promised?
- Does it avoid publishing a staff member's personal contact information?
- Does it avoid collecting user data on this site?

The site should stay local-first: no accounts, no analytics, no cookies, no saved searches, and no third-party fonts. The "Quick exit" button navigates away in the current tab. It does not clear browser history, and the page should not claim that it does.

## A simple maintenance log

Keep the log in commit messages or a private note. Do not create a public file with personal information. For each pass, record:

- Date
- Listings checked
- Listings changed
- Listings needing a phone call
- Listings removed
- Test result

A commit message like `Refresh five source checks; remove closed pantry` is enough. If you need more detail, use the commit body. Do not include a client's name, a staff member's personal number, or a screenshot of someone's ID.

## When to make an emergency correction

If you learn that a listing is actively harmful, such as a wrong address that sends people to a closed building or a phone number that now belongs to someone else, fix it immediately. Do not wait for the monthly pass.

1. Correct or remove the listing.
2. Run `npm test`.
3. Commit with a plain message such as `Fix wrong address for [name]`.
4. If the error came from a source that is still live, add a note to check that source again next month.

A fast correction is better than a perfect process.

## What not to do

- Do not scrape a national directory and dump hundreds of unverified entries into this project.
- Do not copy hours from a search result snippet without opening the source.
- Do not list a program because it sounds good. List it because you checked it.
- Do not publish eligibility promises, legal advice, or medical advice.
- Do not add a tracking pixel, analytics script, or account system to a privacy-focused directory.
- Do not hide a closure by leaving a dead link up.
- Do not treat a `200` status code as proof that the program is open. A page can load while the service is suspended.

## The routine at a glance

- [ ] Monthly: check five listings, rebuild, test, commit.
- [ ] Quarterly: check every listing, including phone, address, eligibility, hours, languages, and privacy.
- [ ] Seasonal: review school supply and holiday schedules before the school year and December.
- [ ] After any user report: correct or remove the listing the same week.
- [ ] Every time: keep the source-checked date honest and never claim live stock.

> **The promise is not that this directory is always current.** The promise is that it shows its work, dates its checks, and fixes what it can. That is a better deal than a polished list that quietly rots.

Use the [Printable Pickup Checklist](pickup-checklist.html) for the reader-facing side and the [Discreet Contact Guide](discreet-contact.html) for privacy language. The [directory](../index.html#directory) is the source of truth for the current entries.
