(() => {
  const resultsForm = document.getElementById("search-form");
  const resultsInput = document.getElementById("search-input");
  const statusEl = document.getElementById("search-status");
  const resultsEl = document.getElementById("search-results");

  const barForm = document.getElementById("search");
  const barInput =
    document.getElementById("header-search-input") ||
    barForm?.querySelector('input[type="search"], input[type="text"], input:not([type])') ||
    null;

  const SEARCH_PAGE_PATH = "/posts/search/";

  // Redirect submissions from the site-wide search-bar partial to the search results page
  if (barForm && barInput) {
    barForm.addEventListener("submit", (e) => {
      const q = barInput.value.trim();
      if (!q) return;
      e.preventDefault();
      window.location.href = `${SEARCH_PAGE_PATH}?q=${encodeURIComponent(q)}`;
    });
  }

  // Only run client-side index search on pages with the search-results layout
  if (!resultsForm || !resultsInput || !statusEl || !resultsEl) return;

  let indexData = null;

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function makeSnippet(page, terms) {
    const text = (page.summary || page.content || "").replace(/\s+/g, " ").trim();
    if (!text) return "";

    const lower = text.toLowerCase();
    let pos = -1;
    for (const term of terms) {
      const idx = lower.indexOf(term);
      if (idx !== -1 && (pos === -1 || idx < pos)) {
        pos = idx;
      }
    }

    if (pos === -1) {
      return text.length > 160 ? `${text.slice(0, 160)}…` : text;
    }

    const start = Math.max(0, pos - 50);
    const end = Math.min(text.length, pos + 110);
    return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
  }

  async function runSearch(rawQuery) {
    const query = rawQuery.trim();
    if (!query) {
      statusEl.textContent = "Type a keyword to search.";
      resultsEl.innerHTML = "";
      return;
    }

    if (!indexData) {
      statusEl.textContent = "Loading search index...";
      try {
        const res = await fetch("/index.json");
        if (!res.ok) {
          statusEl.textContent = "Failed to load search index.";
          return;
        }
        indexData = await res.json();
      } catch {
        statusEl.textContent = "Failed to load search index.";
        return;
      }
    }

    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = indexData.filter((page) => {
      const haystack = [
        page.title || "",
        page.summary || "",
        page.content || "",
        Array.isArray(page.tags) ? page.tags.join(" ") : "",
        Array.isArray(page.categories) ? page.categories.join(" ") : ""
      ]
        .join(" ")
        .toLowerCase();

      return terms.every((term) => haystack.includes(term));
    });

    statusEl.textContent = `${matches.length} result${matches.length === 1 ? "" : "s"} for "${query}"`;

    if (matches.length === 0) {
      resultsEl.innerHTML = "";
      return;
    }

    resultsEl.innerHTML = matches
      .map((page) => {
        const url = escapeHtml(page.url || "#");
        const title = escapeHtml(page.title || "Untitled");
        const snippet = escapeHtml(makeSnippet(page, terms));
        const tags = Array.isArray(page.tags) ? page.tags : [];

        const tagPills = tags
          .map(
            (tag) =>
              `<span class="rounded-full bg-zinc-100 border px-2 py-0.5 text-xs text-zinc-500">${escapeHtml(tag)}</span>`
          )
          .join(" ");

        return `
          <article class="rounded-2xl border bg-white p-4 hover:bg-zinc-100 transition">
            <h2 class="text-xl font-bold mb-2">
              <a href="${url}" class="hover:underline">${title}</a>
            </h2>
            <p class="text-sm text-zinc-500 mb-2">${snippet}</p>
            ${tagPills ? `<div class="flex flex-wrap gap-x-4">${tagPills}</div>` : ""}
          </article>
        `;
      })
      .join("");
  }

  const initialQuery = new URLSearchParams(window.location.search).get("q") || "";
  resultsInput.value = initialQuery;
  if (barInput) {
    barInput.value = initialQuery;
  }
  runSearch(initialQuery);

  resultsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = resultsInput.value.trim();
    const nextUrl = new URL(window.location.href);
    if (q) {
      nextUrl.searchParams.set("q", q);
    } else {
      nextUrl.searchParams.delete("q");
    }
    window.history.replaceState({}, "", nextUrl);
    if (barInput) {
      barInput.value = q;
    }
    runSearch(q);
  });
})();
