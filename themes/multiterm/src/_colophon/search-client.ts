/**
 * Shared search client. Reads the embedded index for each [data-colophon-search]
 * form and filters locally. No network, no dependencies.
 */

interface ClientSearchRecord {
  kind: "post" | "project";
  title: string;
  description: string;
  tags: string[];
  body: string;
  url: string;
}

interface ClientSearchPayload {
  labels: {
    search: string;
    placeholder: string;
    results: string;
    noResults: string;
    clear: string;
    close: string;
  };
  records: ClientSearchRecord[];
}

function normalize(value: string): string {
  return value.normalize("NFC").trim().toLowerCase();
}

function safeRecordUrl(url: string): string {
  // URLs are generated at build time with the site's base/language prefix.
  if (typeof url !== "string" || !url) return "/";
  if (/[\u0000-\u001f\u007f\\]/.test(url)) return "/";
  if (url.startsWith("//")) return "/";
  return /^\/(?!\/)/.test(url) || /^https?:\/\//i.test(url) ? url : "/";
}

export function initSearch(root: HTMLElement): void {
  const script = root.querySelector<HTMLScriptElement>("script[data-colophon-search-index]");
  const input = root.querySelector<HTMLInputElement>("[data-colophon-search-input]");
  const clearButton = root.querySelector<HTMLButtonElement>("[data-colophon-search-clear]");
  const panel = root.querySelector<HTMLElement>("[data-colophon-search-panel]");
  const status = root.querySelector<HTMLElement>("[data-colophon-search-status]");
  const list = root.querySelector<HTMLUListElement>("[data-colophon-search-results]");
  if (!script || !input || !panel || !status || !list) return;

  let payload: ClientSearchPayload;
  try {
    payload = JSON.parse(script.textContent || "{}") as ClientSearchPayload;
  } catch {
    return;
  }
  const records = Array.isArray(payload.records) ? payload.records : [];
  const labels = payload.labels || {
    search: "Search",
    placeholder: "Search…",
    results: "results",
    noResults: "No results",
    clear: "Clear",
    close: "Close",
  };
  const haystacks = records.map((record) => ({
    record,
    text: normalize(
      [record.title, record.description, ...(record.tags || []), record.body || ""].join("\n"),
    ),
  }));

  const hidePanel = (): void => {
    panel.hidden = true;
    input.setAttribute("aria-expanded", "false");
  };
  const showEmptyInput = (): void => {
    hidePanel();
    list.replaceChildren();
    status.textContent = "";
    input.setAttribute("aria-expanded", "false");
    if (clearButton) clearButton.hidden = true;
  };

  const runSearch = (): void => {
    const raw = input.value;
    const query = normalize(raw);
    if (!query) {
      showEmptyInput();
      return;
    }
    if (clearButton) clearButton.hidden = false;
    const tokens = query.split(/\s+/).filter(Boolean);
    const matches: ClientSearchRecord[] = [];
    for (const item of haystacks) {
      if (tokens.every((token) => item.text.includes(token))) matches.push(item.record);
    }
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
    status.textContent = matches.length > 0 ? `${matches.length} ${labels.results}` : labels.noResults;
    list.replaceChildren();
    for (const record of matches.slice(0, 12)) {
      const li = document.createElement("li");
      li.className = "colophon-search-result";
      const link = document.createElement("a");
      link.className = "colophon-search-result-link";
      link.href = safeRecordUrl(record.url);
      const title = document.createElement("span");
      title.className = "colophon-search-result-title";
      title.textContent = record.title;
      const meta = document.createElement("span");
      meta.className = "colophon-search-result-meta";
      meta.textContent = (record.tags || []).slice(0, 3).join(" · ");
      link.append(title, meta);
      if (record.description) {
        const desc = document.createElement("span");
        desc.className = "colophon-search-result-desc";
        desc.textContent = record.description;
        link.append(desc);
      }
      li.append(link);
      list.append(li);
    }
  };

  root.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value.trim()) runSearch();
  });
  input.addEventListener("input", runSearch);
  input.addEventListener("focus", () => {
    if (input.value.trim()) runSearch();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      hidePanel();
      input.focus();
    }
  });
  clearButton?.addEventListener("click", () => {
    input.value = "";
    showEmptyInput();
    input.focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!panel.hidden && event.target instanceof Node && !root.contains(event.target)) hidePanel();
  });
}

export function initAllSearch(): void {
  document.querySelectorAll<HTMLElement>("[data-colophon-search]").forEach((root) => initSearch(root));
}
