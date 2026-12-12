const cards = Array.from(document.querySelectorAll(".resource-card"));
const filters = Array.from(document.querySelectorAll("[data-filter]"));
const searchInput = document.querySelector("#resource-search");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
let activeFilter = "all";

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function updateResults() {
  const query = normalize(searchInput?.value ?? "");
  let visible = 0;

  for (const card of cards) {
    const matchesFilter = activeFilter === "all" || card.dataset.categories.split(" ").includes(activeFilter);
    const matchesQuery = !query || normalize(card.dataset.search).includes(query);
    const show = matchesFilter && matchesQuery;
    card.hidden = !show;
    if (show) visible += 1;
  }

  if (resultCount) {
    const label = visible === 1 ? "listing" : "listings";
    resultCount.textContent = `Showing ${visible} ${label}${activeFilter === "all" ? "" : " in this category"}.`;
  }

  if (emptyState) emptyState.hidden = visible !== 0;
}

for (const button of filters) {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter ?? "all";
    for (const item of filters) {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    }
    updateResults();
  });
}

searchInput?.addEventListener("input", updateResults);

for (const button of document.querySelectorAll("[data-quick-exit]")) {
  button.addEventListener("click", () => {
    window.location.replace("https://www.google.com/search?q=local+weather");
  });
}

for (const button of document.querySelectorAll("[data-print]")) {
  button.addEventListener("click", () => window.print());
}

updateResults();
