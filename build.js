import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(root, "data", "resources.json"), "utf8"));

const categoryInfo = [
  { label: "Diapers", key: "diapers", heading: "Diaper banks and pantries" },
  { label: "Period supplies", key: "period-supplies", heading: "Period supplies" },
  { label: "School supplies", key: "school-supplies", heading: "School supply closets and referrals" },
  { label: "Baby items", key: "baby-items", heading: "Baby-item exchanges and clothing" }
];

const categoryByLabel = new Map(categoryInfo.map((item) => [item.label, item]));
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return `${months[month - 1]} ${day}, ${year}`;
}

function sourceHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "source page";
  }
}

function categoryKeys(resource) {
  return [...new Set(resource.categories.map((label) => categoryByLabel.get(label)?.key).filter(Boolean))];
}

function searchText(resource) {
  return [
    resource.name,
    resource.region,
    resource.county,
    resource.categories.join(" "),
    resource.address,
    resource.eligibility,
    resource.hours,
    resource.languages,
    resource.privacy,
    resource.notes,
    resource.access
  ]
    .join(" ")
    .toLowerCase();
}

function renderBadges(resource) {
  return resource.categories
    .map((label) => {
      const info = categoryByLabel.get(label);
      return `<span class="badge badge-${escapeHtml(info?.key ?? "other")}">${escapeHtml(label)}</span>`;
    })
    .join("");
}

function linkPhoneNumbers(value) {
  return escapeHtml(value).replace(/(\d{3}[-.]\d{3}[-.]\d{4})/g, (match) => `<a href="tel:${match.replace(/\D/g, "")}">${match}</a>`);
}

function renderResourceCard(resource) {
  const keys = categoryKeys(resource);
  const phone = resource.phone ? linkPhoneNumbers(resource.phone) : "";
  const email = resource.email
    ? `<a href="mailto:${escapeHtml(resource.email)}">${escapeHtml(resource.email)}</a>`
    : "";
  const mapQuery = resource.mapQuery === undefined ? resource.address : resource.mapQuery;
  const maps = !mapQuery || resource.address.includes("No fixed storefront")
    ? ""
    : `<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(mapQuery)}" target="_blank" rel="noopener noreferrer">Directions</a>`;

  const contactItems = [
    phone,
    email,
    maps,
    `<a class="source-link" href="${escapeHtml(resource.url)}" target="_blank" rel="noopener noreferrer">Source: ${escapeHtml(sourceHost(resource.url))}</a>`
  ].filter(Boolean);

  return `
    <article class="resource-card" id="resource-${escapeHtml(resource.id)}" data-categories="${escapeHtml(keys.join(" "))}" data-search="${escapeHtml(searchText(resource))}">
      <div class="card-head">
        <div class="badges">${renderBadges(resource)}</div>
        <span class="access">${escapeHtml(resource.access)}</span>
      </div>
      <h3>${escapeHtml(resource.name)}</h3>
      <p class="region">${escapeHtml(resource.region)} <span aria-hidden="true">/</span> ${escapeHtml(resource.county)}</p>
      <dl class="facts">
        <dt>Eligibility</dt>
        <dd>${escapeHtml(resource.eligibility)}</dd>
        <dt>Hours</dt>
        <dd>${escapeHtml(resource.hours)}</dd>
        <dt>Languages</dt>
        <dd>${escapeHtml(resource.languages)}</dd>
        <dt>Privacy steps</dt>
        <dd>${escapeHtml(resource.privacy)}</dd>
      </dl>
      <p class="address"><span class="label">Where:</span> ${escapeHtml(resource.address)}</p>
      <p class="notes"><span class="label">Good to know:</span> ${escapeHtml(resource.notes)}</p>
      <div class="contact-row">${contactItems.join("")}</div>
      <p class="checked">Source checked ${escapeHtml(formatDate(resource.lastChecked))}. This is not a live stock check.</p>
    </article>`;
}

function renderFilterCounts() {
  const counts = new Map(categoryInfo.map((info) => [info.key, 0]));
  for (const resource of data.resources) {
    for (const key of categoryKeys(resource)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return { counts, total: data.resources.length };
}

function renderFilterButtons() {
  const { counts } = renderFilterCounts();
  const buttons = [
    `<button class="filter is-active" type="button" data-filter="all" aria-controls="resource-grid" aria-pressed="true">All <span>${data.resources.length}</span></button>`,
    ...categoryInfo.map(
      (info) =>
        `<button class="filter" type="button" data-filter="${escapeHtml(info.key)}" aria-controls="resource-grid" aria-pressed="false">${escapeHtml(info.label)} <span>${counts.get(info.key) ?? 0}</span></button>`
    )
  ];
  return buttons.join("\n");
}

function renderGuideCards() {
  return [
    {
      href: "guides/pickup-checklist.html",
      title: "Printable pickup checklist",
      text: "A printable plan for what to ask, what to bring, and how to protect your time and privacy at the door."
    },
    {
      href: "guides/discreet-contact.html",
      title: "Discreet-contact guide",
      text: "Phone, email, and in-person scripts for asking for help without oversharing or announcing your business."
    },
    {
      href: "guides/stale-link-routine.html",
      title: "Stale-link maintenance",
      text: "A realistic monthly and quarterly routine for keeping hours, addresses, and eligibility notes honest."
    }
  ]
    .map(
      (item) => `
      <article class="guide-card">
        <h3><a href="${escapeHtml(item.href)}">${escapeHtml(item.title)}</a></h3>
        <p>${escapeHtml(item.text)}</p>
        <a class="text-link" href="${escapeHtml(item.href)}">Open guide <span aria-hidden="true">-&gt;</span></a>
      </article>`
    )
    .join("");
}

function pageShell({ title, description, body, bodyClass = "", base = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#17685f">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${base}assets/styles.css">
  <script src="${base}assets/app.js" defer></script>
</head>
<body class="${escapeHtml(bodyClass)}">
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${base}index.html">
        <span class="brand-mark" aria-hidden="true">FE</span>
        <span>${escapeHtml(data.meta.shortTitle)}</span>
      </a>
      <nav aria-label="Main">
        <a href="${base}index.html#directory">Directory</a>
        <a href="${base}guides/pickup-checklist.html">Checklist</a>
        <a href="${base}guides/discreet-contact.html">Privacy</a>
        <a href="${base}resources.md">Markdown</a>
      </nav>
      <a class="quick-exit" data-quick-exit href="https://www.google.com/search?q=local+weather" aria-label="Quick exit: replace this page with a weather search">Quick exit</a>
    </div>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <p class="footer-brand">${escapeHtml(data.meta.shortTitle)}</p>
        <p>A local-first directory from Asdale Dynamics, LLC. No accounts, no tracking, no signatures.</p>
      </div>
      <div>
        <p class="footer-label">Use the directory</p>
        <p><a href="${base}index.html#directory">All listings</a></p>
        <p><a href="${base}guides/pickup-checklist.html">Printable checklist</a></p>
        <p><a href="${base}resources.md">Markdown edition</a></p>
        <p><a href="${base}guides/stale-link-routine.html">Maintenance routine</a></p>
      </div>
      <div>
        <p class="footer-label">Before you go</p>
        <p>Call or check the source page. Hours, stock, and eligibility can change.</p>
        <p class="small">Source checked ${escapeHtml(formatDate(data.meta.checked))}.</p>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

function buildIndex() {
  const cardMarkup = data.resources.map(renderResourceCard).join("\n");
  const body = `
  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">Central Indiana / source checked ${escapeHtml(formatDate(data.meta.checked))}</p>
          <h1>Free diapers, period supplies, school supplies, and baby items.</h1>
          <p class="lede">${escapeHtml(data.meta.intro)}</p>
          <div class="hero-actions">
            <a class="button primary" href="#directory">Browse ${data.resources.length} listings</a>
            <a class="button secondary" href="guides/pickup-checklist.html">Get the print checklist</a>
          </div>
          <p class="small hero-note">No eligibility promises. No live stock. Start with a phone call.</p>
        </div>
        <aside class="hero-card" aria-label="How to use this directory">
          <p class="card-kicker">The short version</p>
          <ol class="steps">
            <li><strong>Pick one need.</strong> Diapers, period supplies, school supplies, or baby items.</li>
            <li><strong>Read the privacy line.</strong> It tells you whether to call, register, drive through, or walk up.</li>
            <li><strong>Call first.</strong> Ask about stock, size, ID, and the current hours.</li>
          </ol>
          <p class="small">Need a human navigator? Call <a href="tel:211">2-1-1</a> or <a href="tel:8662119966">866-211-9966</a>. Indiana 211 is free and confidential.</p>
        </aside>
      </div>
    </section>

    <section class="directory" id="directory">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="eyebrow">Browse the directory</p>
            <h2>One trip. A little less guesswork.</h2>
          </div>
          <p class="section-note">Each listing names region, eligibility, hours, languages, and privacy steps. We checked the source pages, not the shelves.</p>
        </div>
        <div class="toolbar" role="search">
          <label class="search-field" for="resource-search">
            <span>Search</span>
            <input id="resource-search" type="search" placeholder="Name, area, or need" autocomplete="off">
          </label>
          <div class="filters" role="group" aria-label="Filter by need">
            ${renderFilterButtons()}
          </div>
        </div>
        <noscript><p class="notice">JavaScript is off, so search and filters are unavailable. Every listing is still shown below.</p></noscript>
        <p class="result-count" id="result-count" aria-live="polite">Showing all ${data.resources.length} listings.</p>
        <div class="resource-grid" id="resource-grid">
          ${cardMarkup}
        </div>
        <p class="empty-state" id="empty-state" hidden>No match yet. Try a broader word, or clear the search.</p>
      </div>
    </section>

    <section class="guides">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="eyebrow">Practical extras</p>
            <h2>Plan the trip, protect the ask.</h2>
          </div>
          <p class="section-note">Short, printable, and written for a stressful week. No sign-up required.</p>
        </div>
        <div class="guide-grid">
          ${renderGuideCards()}
        </div>
      </div>
    </section>

    <section class="fallback">
      <div class="wrap fallback-grid">
        <div>
          <p class="eyebrow">If none of these fit</p>
          <h2>Keep looking without starting over.</h2>
          <p>Indiana 211 keeps a wider database and can search by ZIP code. The Indiana Diaper Bank has a ZIP-based partner finder. Project Period Indy can point you to a Central Indiana partner agency.</p>
        </div>
        <div class="fallback-links">
          <a class="link-card" href="https://www.in.gov/fssa/indiana-211/" target="_blank" rel="noopener noreferrer">
            <span>Indiana 211</span>
            <small>Call 2-1-1 or 866-211-9966. Text your ZIP to 898-211. in.gov</small>
          </a>
          <a class="link-card" href="https://www.indianadiaperbank.org/get-diapers" target="_blank" rel="noopener noreferrer">
            <span>Indiana Diaper Bank</span>
            <small>ZIP code partner finder. Call ahead for stock. indianadiaperbank.org</small>
          </a>
          <a class="link-card" href="https://www.projectperiod.org/" target="_blank" rel="noopener noreferrer">
            <span>Project Period Indy</span>
            <small>Period supplies through Central Indiana partner agencies. projectperiod.org</small>
          </a>
        </div>
      </div>
    </section>

    <section class="disclaimer">
      <div class="wrap">
        <h2>What this directory is - and is not</h2>
        <p>${escapeHtml(data.meta.disclaimer)}</p>
        <p class="small">If a listing is wrong, use the <a href="guides/stale-link-routine.html">stale-link routine</a> to correct the data and note the date. If you are in immediate danger, call 911. For crisis support, call or text 988.</p>
      </div>
    </section>
  </main>`;

  return pageShell({
    title: `${data.meta.title} | Asdale Dynamics, LLC`,
    description: `${data.meta.tagline} A source-checked directory with privacy steps and a printable pickup checklist.`,
    body
  });
}

function slugifyHeading(text, used) {
  const base = String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function inlineMarkdown(text) {
  let value = escapeHtml(text);
  const codes = [];
  value = value.replace(/`([^`]+)`/g, (_, code) => {
    codes.push(code);
    return `\u0000CODE${codes.length - 1}\u0000`;
  });
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const safe = /^(https?:|mailto:|tel:|#|\/|\.{0,2}\/)/i.test(href) || !/^[a-z][a-z0-9+.-]*:/i.test(href) ? href : "#";
    return `<a href="${escapeHtml(safe)}">${label}</a>`;
  });
  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  value = value.replace(/\u0000CODE(\d+)\u0000/g, (_, index) => `<code>${codes[Number(index)]}</code>`);
  return value;
}

function renderMarkdown(markdown) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const used = new Map();
  const output = [];
  let index = 0;

  function startsBlock(line) {
    return /^(#{1,6}\s|```|>\s?|[-*]\s+|\d+\.\s+|---+$)/.test(line);
  }

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (/^```/.test(line)) {
      const lang = line.replace(/^```/, "").trim();
      const code = [];
      index += 1;
      while (index < lines.length && !/^```/.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      output.push(`<pre><code${lang ? ` class="language-${escapeHtml(lang)}"` : ""}>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = slugifyHeading(text, used);
      output.push(`<h${level} id="${escapeHtml(id)}">${inlineMarkdown(text)}</h${level}>`);
      index += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      output.push("<hr>");
      index += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      output.push(`<blockquote>${quote.map((item) => `<p>${inlineMarkdown(item)}</p>`).join("")}</blockquote>`);
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      const hasTasks = items.some((item) => /^\[[ xX]\]\s+/.test(item));
      const listItems = items
        .map((item) => {
          const task = item.match(/^\[([ xX])\]\s+(.*)$/);
          if (task) {
            const checked = task[1].toLowerCase() === "x";
            return `<li class="task${checked ? " is-done" : ""}"><span class="checkbox" aria-hidden="true">${checked ? "&#10003;" : ""}</span><span>${inlineMarkdown(task[2])}</span></li>`;
          }
          return `<li>${inlineMarkdown(item)}</li>`;
        })
        .join("");
      output.push(`<ul${hasTasks ? ' class="task-list"' : ""}>${listItems}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }
      output.push(`<ol>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ol>`);
      continue;
    }

    const paragraph = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !startsBlock(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    output.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
  }

  return output.join("\n");
}

function guidePage(slug, title, description, html, isPrintable = false) {
  const body = `
  <main id="main" class="guide-main">
    <div class="wrap guide-wrap">
      <p class="breadcrumb"><a href="../index.html">Directory</a> / Guide</p>
      <div class="guide-actions no-print">
        <a class="text-link" href="../index.html#directory">Back to listings</a>
        ${isPrintable ? '<button class="button primary small-button" type="button" data-print>Print this checklist</button>' : ""}
      </div>
      <article class="guide-content">
        ${html}
      </article>
      <aside class="guide-footnote no-print">
        <p><strong>No promises.</strong> This directory is information, not an eligibility decision. Call the program before you travel.</p>
        <p><a href="pickup-checklist.html">Printable pickup checklist</a> / <a href="discreet-contact.html">Discreet-contact guide</a> / <a href="stale-link-routine.html">Maintenance routine</a></p>
      </aside>
    </div>
  </main>`;
  return pageShell({ title, description, body, bodyClass: `guide-page${isPrintable ? " printable" : ""}`, base: "../" });
}

function buildGuide(slug, isPrintable = false) {
  const markdown = readFileSync(join(root, "guides", `${slug}.md`), "utf8");
  const titleLine = markdown.match(/^#\s+(.+)$/m);
  const title = titleLine ? titleLine[1].replace(/[*_`]/g, "") : slug;
  const description = `A practical guide from the Central Indiana Free Essentials Directory: ${title}.`;
  const html = renderMarkdown(markdown);
  const page = guidePage(slug, `${title} | Free Essentials Indy`, description, html, isPrintable);
  writeFileSync(join(root, "guides", `${slug}.html`), page);
}

function buildResourcesMarkdown() {
  const lines = [
    `# ${data.meta.title} - Markdown edition`,
    "",
    data.meta.intro,
    "",
    `**Source checked:** ${formatDate(data.meta.checked)}. This is not a live stock check.`,
    "",
    `**Scope:** ${data.meta.scope}.`,
    "",
    "> " + data.meta.disclaimer,
    "",
    "## Browse by need",
    ""
  ];

  for (const info of categoryInfo) {
    lines.push(`### ${info.heading}`, "");
    for (const resource of data.resources.filter((item) => item.categories.includes(info.label))) {
      lines.push(`- [${resource.name}](#${resource.id})`);
    }
    lines.push("");
  }

  lines.push("## All listings", "");

  for (const resource of data.resources) {
    lines.push(`<a id="${resource.id}"></a>`, `### ${resource.name}`, "");
    lines.push(`- **Need:** ${resource.categories.join(", ")}`);
    lines.push(`- **Region:** ${resource.region} (${resource.county})`);
    lines.push(`- **Where:** ${resource.address}`);
    if (resource.phone) lines.push(`- **Phone:** ${resource.phone}`);
    if (resource.email) lines.push(`- **Email:** ${resource.email}`);
    lines.push(`- **Access:** ${resource.access}`);
    lines.push(`- **Eligibility:** ${resource.eligibility}`);
    lines.push(`- **Hours:** ${resource.hours}`);
    lines.push(`- **Languages:** ${resource.languages}`);
    lines.push(`- **Privacy steps:** ${resource.privacy}`);
    lines.push(`- **Good to know:** ${resource.notes}`);
    lines.push(`- **Source:** [${sourceHost(resource.url)}](${resource.url})`);
    lines.push(`- **Source checked:** ${formatDate(resource.lastChecked)}`);
    lines.push("");
  }

  lines.push(
    "## Keep this current",
    "",
    "Use the [stale-link maintenance routine](guides/stale-link-routine.md) when a program moves, closes, changes hours, or changes its intake rules. Edit `data/resources.json`, run `npm test`, and rebuild the Markdown and HTML editions.",
    "",
    `Copyright (c) 2026 Asdale Dynamics, LLC. Built by Asdale Dynamics, LLC.`,
    ""
  );

  writeFileSync(join(root, "resources.md"), lines.join("\n"));
}

mkdirSync(join(root, "guides"), { recursive: true });
writeFileSync(join(root, "index.html"), buildIndex());
buildResourcesMarkdown();
buildGuide("pickup-checklist", true);
buildGuide("discreet-contact");
buildGuide("stale-link-routine");

console.log(`Built index.html, resources.md, and 3 guide pages from ${data.resources.length} listings.`);
