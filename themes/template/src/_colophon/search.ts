/**
 * Colophon shared site search (theme floor, 0.6.1).
 *
 * Build-time helper + labels for the shared Search.astro component. Every theme
 * passes its already localized primary posts/projects (drafts filtered, sibling
 * translations grouped by localized-content.ts) and gets one consistent index:
 * - only posts + projects are searchable (notes stay isolated);
 * - URLs are absolute from site root with the current base/language prefix;
 * - text matching is local, case-insensitive and token-based (no network).
 */

export interface SearchEntryData {
  title?: string | null;
  description?: string | null;
  tags?: string[] | null;
  draft?: boolean | null;
}

export interface SearchEntryLike {
  id?: string;
  slug?: string;
  body?: string | null;
  data?: SearchEntryData | Record<string, unknown>;
}

export interface SearchRecord {
  kind: "post" | "project";
  title: string;
  description: string;
  tags: string[];
  body: string;
  url: string;
}

export interface SearchLabels {
  search: string;
  placeholder: string;
  results: string;
  noResults: string;
  clear: string;
  close: string;
}

export function searchLabels(lang: string | null | undefined): SearchLabels {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) {
    return {
      search: "搜尋文章與作品",
      placeholder: "搜尋文章與作品…",
      results: "筆結果",
      noResults: "找不到符合的內容。",
      clear: "清除搜尋",
      close: "關閉搜尋",
    };
  }
  if (key.startsWith("zh")) {
    return {
      search: "搜索文章与作品",
      placeholder: "搜索文章与作品…",
      results: "条结果",
      noResults: "没有找到匹配的内容。",
      clear: "清除搜索",
      close: "关闭搜索",
    };
  }
  if (key.startsWith("ko")) {
    return {
      search: "글과 작품 검색",
      placeholder: "글과 작품 검색…",
      results: "개의 결과",
      noResults: "일치하는 내용이 없습니다.",
      clear: "검색 지우기",
      close: "검색 닫기",
    };
  }
  if (key.startsWith("ja")) {
    return {
      search: "記事と作品を検索",
      placeholder: "記事と作品を検索…",
      results: "件の結果",
      noResults: "一致する内容が見つかりません。",
      clear: "検索をクリア",
      close: "検索を閉じる",
    };
  }
  return {
    search: "Search posts and projects",
    placeholder: "Search posts and projects…",
    results: "results",
    noResults: "No matching content found.",
    clear: "Clear search",
    close: "Close search",
  };
}

function stripMarkdown(markdown: string): string {
  return String(markdown || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, " $1 ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, " $1 ")
    .replace(/:::(?:note|tip|important|warning|caution)(?:\[[^\]]*\])?/gi, " ")
    .replace(/^:::$/gm, " ")
    .replace(/:[a-z]+\[([^\]]+)\]/gi, " $1 ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, " ")
    .replace(/^\s{0,3}>\s?/gm, " ")
    .replace(/\*{1,3}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSearchRecords(
  entries: SearchEntryLike[],
  kind: "post" | "project",
  baseInput: string,
  maxBodyChars = 6000,
): SearchRecord[] {
  const base = (baseInput || "/").endsWith("/") ? baseInput || "/" : `${baseInput}/`;
  const prefix = kind === "post" ? "posts" : "projects";
  const records: SearchRecord[] = [];
  let bodyBudget = Math.max(0, maxBodyChars) * 30;
  for (const entry of entries) {
    if (records.length >= 200) break;
    const data = (entry?.data ?? {}) as SearchEntryData;
    if (kind === "post" && data.draft === true) continue;
    const slug = String(entry.id ?? entry.slug ?? "").trim();
    if (!slug) continue;
    const title = String(data.title ?? "").trim();
    if (!title) continue;
    const description = String(data.description ?? "").trim();
    const tags = Array.isArray(data.tags) ? data.tags.map((tag) => String(tag).trim()).filter(Boolean) : [];
    const available = Math.min(Math.max(0, maxBodyChars), bodyBudget);
    const body = stripMarkdown(String(entry.body ?? "")).slice(0, available);
    bodyBudget -= body.length;
    records.push({
      kind,
      title,
      description,
      tags,
      body,
      url: `${base}${prefix}/${encodeURIComponent(slug)}/`,
    });
  }
  return records;
}

export function safeSearchJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
