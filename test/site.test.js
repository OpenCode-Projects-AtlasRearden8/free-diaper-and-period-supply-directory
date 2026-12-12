import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = join(root, "data", "resources.json");
const data = JSON.parse(readFileSync(dataPath, "utf8"));
const requiredFields = [
  "id",
  "name",
  "region",
  "county",
  "address",
  "url",
  "eligibility",
  "hours",
  "languages",
  "privacy",
  "access",
  "notes",
  "lastChecked"
];
const allowedCategories = new Set(["Diapers", "Period supplies", "School supplies", "Baby items"]);

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function wordCount(markdown) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`|-]/g, " ");
  return (text.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) ?? []).length;
}

function htmlAttributes(html, attribute) {
  return [...html.matchAll(new RegExp(`${attribute}="([^"]+)"`, "g"))].map((match) => match[1]);
}

function hasAnchor(file, anchor) {
  const html = readFileSync(file, "utf8");
  return new RegExp(`(?:id|name)="${anchor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(html);
}

test("resource data is complete and uses real, specific fields", () => {
  assert.ok(Array.isArray(data.resources), "resources must be an array");
  assert.ok(data.resources.length >= 12, "the directory should stay useful with at least 12 listings");
  assert.match(data.meta.checked, /^\d{4}-\d{2}-\d{2}$/);

  const ids = new Set();
  const categories = new Map();

  for (const resource of data.resources) {
    for (const field of requiredFields) {
      assert.equal(typeof resource[field], "string", `${resource.id ?? "unknown"} is missing ${field}`);
      assert.ok(resource[field].trim().length > 3, `${resource.id} has an empty ${field}`);
    }
    assert.match(resource.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(resource.id), `duplicate id: ${resource.id}`);
    ids.add(resource.id);
    assert.match(resource.lastChecked, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(resource.lastChecked, data.meta.checked);
    assert.match(resource.url, /^https:\/\/[^ ]+$/);
    assert.ok(!resource.url.includes("example.com"));
    assert.ok(Array.isArray(resource.categories) && resource.categories.length > 0);
    for (const category of resource.categories) {
      assert.ok(allowedCategories.has(category), `unknown category ${category}`);
      categories.set(category, (categories.get(category) ?? 0) + 1);
    }
    if (resource.phone) assert.match(resource.phone, /\d{3}[-.]\d{3}[-.]\d{4}/);
    if (resource.email) assert.match(resource.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    if (resource.mapQuery !== undefined) assert.equal(typeof resource.mapQuery, "string", `${resource.id} mapQuery must be a string`);
    assert.ok(resource.privacy.length > 30, `${resource.id} needs a practical privacy note`);
    assert.ok(resource.languages.length > 10, `${resource.id} needs a language note`);
    assert.ok(resource.hours.length > 10, `${resource.id} needs an hours note`);
  }

  for (const category of allowedCategories) {
    assert.ok((categories.get(category) ?? 0) >= 2, `category ${category} needs at least two listings`);
  }
});

test("generated HTML and Markdown include every listing", () => {
  const indexHtml = read("index.html");
  const resourcesMarkdown = read("resources.md");
  assert.ok(indexHtml.includes("id=\"directory\""));
  assert.ok(indexHtml.includes("id=\"resource-search\""));
  assert.ok(indexHtml.includes("data-quick-exit"));
  assert.ok(indexHtml.includes(data.meta.shortTitle), "short title should appear in the generated page");
  assert.ok(indexHtml.includes(data.meta.tagline), "tagline should appear in the description");
  assert.match(indexHtml, /<meta name="referrer" content="no-referrer">/);
  assert.match(indexHtml, /<div class="filters" role="group" aria-label="Filter by need">/);
  assert.match(indexHtml, /<a class="quick-exit" data-quick-exit href="https:\/\/www\.google\.com\/search\?q=local\+weather"/);
  assert.match(indexHtml, /<link rel="icon" href="assets\/favicon\.svg" type="image\/svg\+xml">/);
  assert.equal((indexHtml.match(/class="resource-card"/g) ?? []).length, data.resources.length);

  const categoryKeys = {
    "Diapers": "diapers",
    "Period supplies": "period-supplies",
    "School supplies": "school-supplies",
    "Baby items": "baby-items"
  };
  const allCount = new RegExp(`data-filter="all"[^>]*>All <span>${data.resources.length}</span>`);
  assert.match(indexHtml, allCount, "the All filter count should match the data");
  for (const [label, key] of Object.entries(categoryKeys)) {
    const count = data.resources.filter((resource) => resource.categories.includes(label)).length;
    const filter = new RegExp(`data-filter="${key}"[^>]*>${label} <span>${count}</span>`);
    assert.match(indexHtml, filter, `${label} filter count should match the data`);
  }

  for (const anchor of indexHtml.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    assert.match(anchor[0], /rel="noopener noreferrer"/, "external links should isolate the opener and referrer");
  }

  for (const resource of data.resources) {
    assert.ok(indexHtml.includes(`id="resource-${resource.id}"`), `missing card for ${resource.id}`);
    assert.ok(indexHtml.includes(escapeHtml(resource.name)), `missing name for ${resource.id}`);
    assert.ok(resourcesMarkdown.includes(`<a id="${resource.id}"></a>`), `missing Markdown anchor for ${resource.id}`);
    assert.ok(resourcesMarkdown.includes(`### ${resource.name}`), `missing Markdown heading for ${resource.id}`);
  }
});

test("all local HTML links and anchors resolve", () => {
  const pages = ["index.html", ...readdirSync(join(root, "guides")).filter((file) => file.endsWith(".html")).map((file) => `guides/${file}`)];

  for (const page of pages) {
    const pagePath = join(root, page);
    const html = readFileSync(pagePath, "utf8");
    const links = [...htmlAttributes(html, "href"), ...htmlAttributes(html, "src")];

    for (const link of links) {
      if (/^(https?:|mailto:|tel:|data:)/.test(link)) continue;
      const [pathPart, anchor] = link.split("#");
      const target = pathPart ? resolve(dirname(pagePath), pathPart) : pagePath;
      assert.ok(existsSync(target), `${page} has a broken local link: ${link}`);
      if (anchor) assert.ok(hasAnchor(target, anchor), `${page} links to missing anchor: ${link}`);
    }
  }
});

test("Markdown local links resolve", () => {
  const markdownFiles = ["resources.md", ...readdirSync(join(root, "guides")).filter((file) => file.endsWith(".md")).map((file) => `guides/${file}`)];
  for (const file of markdownFiles) {
    const markdown = readFileSync(join(root, file), "utf8");
    for (const match of markdown.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const link = match[1];
      if (/^(https?:|mailto:|tel:)/.test(link)) continue;
      const [pathPart, anchor] = link.split("#");
      const target = pathPart ? resolve(root, dirname(file), pathPart) : join(root, file);
      assert.ok(existsSync(target), `${file} has a broken Markdown link: ${link}`);
      if (anchor) assert.ok(hasAnchor(target, anchor), `${file} links to missing anchor: ${link}`);
    }
  }
});

test("three guides are substantive", () => {
  const guides = ["pickup-checklist.md", "discreet-contact.md", "stale-link-routine.md"];
  const counts = guides.map((file) => wordCount(read(`guides/${file}`)));
  counts.forEach((count, index) => assert.ok(count >= 1200, `${guides[index]} needs at least 1200 words`));
  assert.ok(counts.reduce((sum, count) => sum + count, 0) >= 3000, "guides need at least 3000 words total");
});

test("printable checklist has real checkboxes and print behavior", () => {
  const markdown = read("guides/pickup-checklist.md");
  const html = read("guides/pickup-checklist.html");
  const css = read("assets/styles.css");
  assert.ok((markdown.match(/- \[ \]/g) ?? []).length >= 10);
  assert.ok(html.includes("task-list"));
  assert.ok(html.includes("data-print"));
  assert.ok(css.includes("@media print"));
  assert.ok(css.includes(".checkbox"));
});

test("README has copy-paste usage commands and credits the LLC", () => {
  const readme = read("README.md");
  assert.match(readme, /## Usage/);
  assert.ok(readme.includes("npm test"));
  assert.ok(readme.includes("npm run build"));
  assert.ok(readme.includes("npm run serve"));
  assert.ok(readme.includes("Asdale Dynamics, LLC"));
});

test("LICENSE carries the required copyright line", () => {
  const license = read("LICENSE");
  assert.ok(license.includes("Copyright (c) 2026 Asdale Dynamics, LLC"));
  assert.match(license, /MIT License/);
});

test("content has no unfinished markers", () => {
  const files = [
    "README.md",
    "STATUS.md",
    "index.html",
    "resources.md",
    "data/resources.json",
    "build.js",
    "serve.js",
    "assets/app.js",
    "assets/styles.css",
    "guides/pickup-checklist.md",
    "guides/discreet-contact.md",
    "guides/stale-link-routine.md",
    "guides/pickup-checklist.html",
    "guides/discreet-contact.html",
    "guides/stale-link-routine.html"
  ];

  for (const file of files) {
    assert.ok(existsSync(join(root, file)), `expected ${file} to exist`);
    const content = read(file);
    assert.doesNotMatch(content, /\bTODO\b|\bFIXME\b|\bTBD\b|lorem ipsum/i, `${file} has an unfinished marker`);
  }
});

test("directory is local-first and makes no live-stock claim", () => {
  const app = read("assets/app.js");
  const indexHtml = read("index.html");
  assert.ok(!app.includes("localStorage"));
  assert.ok(!app.includes("sessionStorage"));
  assert.ok(indexHtml.includes("not a live stock check"));
  assert.ok(indexHtml.includes("cannot promise supplies"));
  assert.ok(indexHtml.includes("Quick exit"));
  assert.ok(!indexHtml.includes("fonts.googleapis.com"));
  assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:\/\//.test(indexHtml), "assets must be local");
  assert.ok(!read("assets/styles.css").includes("@import"));
});
