/**
 * Shared i18n skeleton. Themes only add the keys that belong to their own UI;
 * the platform floor (navigation, lists, pagination, archive, tags, about,
 * footer, empty states, 404, aria labels) lives here in zh_CN + en.
 */

export type LanguageCode = "zh_CN" | "en" | string;
export type DictionaryEntry = readonly [zh: string, en: string];

export const CORE_DICT: Record<string, DictionaryEntry> = {
  home: ["首页", "Home"],
  posts: ["文章", "Posts"],
  projects: ["作品", "Projects"],
  archive: ["归档", "Archive"],
  tags: ["标签", "Tags"],
  about: ["关于", "About"],
  search: ["搜索", "Search"],
  previous: ["上一页", "Previous"],
  next: ["下一页", "Next"],
  prevPage: ["← 上一页", "← Previous"],
  nextPage: ["下一页 →", "Next →"],
  previousPage: ["上一页", "Previous page"],
  nextPageAria: ["下一页", "Next page"],
  pagination: ["分页", "Pagination"],
  readMore: ["了解更多", "Read more"],
  viewAll: ["查看全部", "View all"],
  viewProject: ["查看作品 ↗", "View project ↗"],
  noPosts: ["还没有文章。", "No posts yet."],
  noProjects: ["还没有作品。", "No projects yet."],
  noTags: ["还没有标签。", "No tags yet."],
  notFoundTitle: ["找不到这一页", "Page not found"],
  notFoundDesc: ["这个地址没有对应的页面。", "The page you are looking for could not be found."],
  notFoundBody: ["这个地址没有对应的页面，可以用导航返回首页。", "Please use the navigation or return home to find your way back."],
  backToHome: ["返回首页", "Back to home"],
  backToPosts: ["返回文章列表", "Back to posts"],
  backToProjects: ["返回作品列表", "Back to projects"],
  backToTags: ["返回全部标签", "Back to all tags"],
  rss: ["RSS 订阅", "RSS feed"],
  sitemap: ["站点地图", "Sitemap"],
  skipToContent: ["跳到正文", "Skip to content"],
  mainNav: ["主导航", "Main navigation"],
  footerNav: ["页脚导航", "Footer navigation"],
  backToTop: ["回到顶部", "Back to top"],
  toggleTheme: ["切换明暗主题", "Toggle light and dark theme"],
  openMenu: ["打开菜单", "Open main menu"],
  toc: ["目录", "Table of contents"],
  readingTime: ["阅读时间", "Reading time"],
  findMeOn: ["在这些地方找到我", "Find me on"],
  postsTimeline: ["文章时间线", "Posts timeline"],
  projectsTimeline: ["作品时间线", "Projects timeline"],
  publishedAt: ["发布于", "Published"],
  updated: ["更新于", "Updated"],
  draft: ["（草稿）", "(Draft)"],
  language: ["语言", "Language"],
  switchLanguage: ["切换语言", "Switch language"],
  themeColor: ["主题色", "Theme color"],
  lightMode: ["浅色", "Light"],
  darkMode: ["深色", "Dark"],
  systemMode: ["跟随系统", "System"],
  comments: ["评论", "Comments"],
  postCount: ["文章", "post"],
  postsCount: ["文章", "posts"],
  projectCount: ["作品", "project"],
  projectsCount: ["作品", "projects"],
  copyCode: ["复制代码", "Copy code"],
  copied: ["已复制", "Copied"],
  content: ["内容", "Content"],
  notes: ["小笺", "Notes"],
  noNotes: ["还没有小笺。", "No notes yet."],
  notesHeatmap: ["小笺热力图", "Notes heatmap"],
  notesHeatmapHint: [
    "过去一年的小笺 · 点击方块跳到当天",
    "Notes in the past year · Click a square to jump to that day",
  ],
  notesFew: ["少", "Less"],
  notesMany: ["多", "More"],
  notesTimeline: ["小笺时间线", "Notes timeline"],
};

export interface I18nOptions<K extends string = string> {
  lang: LanguageCode;
  /** Theme-owned keys. Each entry is [zh_CN, en]; other languages fall back to en. */
  extra?: Partial<Record<K, DictionaryEntry>>;
  /** Optional full dictionaries keyed by lowercase language code (e.g. zh_tw). */
  languages?: Record<string, Partial<Record<string, string>>>;
}

export interface I18nResult<K extends string = string> {
  lang: LanguageCode;
  isZh: boolean;
  t: (key: K | keyof typeof CORE_DICT) => string;
  has: (key: string) => boolean;
  keys: string[];
}

export function normalizeLangKey(lang: LanguageCode): string {
  return String(lang || "en").trim().toLowerCase().replace(/-/g, "_");
}

export function isChineseLang(lang: LanguageCode): boolean {
  return normalizeLangKey(lang).startsWith("zh");
}

const PROJECT_MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

function parseProjectMonth(value: string | null | undefined): { year: string; month: string } | null {
  const match = String(value ?? "").trim().match(PROJECT_MONTH_RE);
  if (!match) return null;
  return { year: match[1]!, month: match[2]! };
}

function intlLocaleForPeriod(langKey: string): string {
  if (langKey === "zh_tw" || langKey === "zh_hk") return "zh-TW";
  if (langKey.startsWith("zh")) return "zh-CN";
  return "en-US";
}

function formatProjectMonth(parts: { year: string; month: string }, langKey: string): string {
  const zh = langKey.startsWith("zh");
  const date = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, 1));
  const formatter = new Intl.DateTimeFormat(intlLocaleForPeriod(langKey), {
    year: "numeric",
    month: zh ? "2-digit" : "short",
    timeZone: "UTC",
  });
  if (!zh) return formatter.format(date).replace(",", "");
  const formatted = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  const year = formatted.year ?? parts.year;
  const month = formatted.month ?? parts.month;
  return `${year}.${String(month).padStart(2, "0")}`;
}

/**
 * Localized project period: zh → `2024.09 — 至今` / `2024.09 — 2025.06`,
 * non-zh → `Sep 2024 — Present` / `Sep 2024 — Jun 2025`.
 * Uses Intl.DateTimeFormat for month/year formatting; zh_TW uses 迄今 for `end: present`;
 * missing/invalid start returns "".
 */
export function formatProjectPeriod(
  start: string | null | undefined,
  end: string | null | undefined,
  lang: string | null | undefined = "zh_CN",
): string {
  const startParts = parseProjectMonth(start);
  if (!startParts) return "";
  const langKey = normalizeLangKey(String(lang ?? "zh_CN"));
  const zh = langKey.startsWith("zh");
  const rawEnd = String(end ?? "").trim();
  let endText = "";
  if (rawEnd.toLowerCase() === "present") {
    if (!zh) endText = "Present";
    else endText = langKey === "zh_tw" || langKey === "zh_hk" ? "迄今" : "至今";
  } else {
    const endParts = parseProjectMonth(rawEnd);
    if (endParts) endText = formatProjectMonth(endParts, langKey);
  }
  const startText = formatProjectMonth(startParts, langKey);
  return endText ? `${startText} — ${endText}` : startText;
}

export function createI18n<K extends string = string>(options: I18nOptions<K>): I18nResult<K> {
  const lang = options.lang || "zh_CN";
  const isZh = isChineseLang(lang);
  const extra = (options.extra ?? {}) as Record<string, DictionaryEntry>;
  const normalizedLang = normalizeLangKey(lang);
  const langDict =
    options.languages && Object.prototype.hasOwnProperty.call(options.languages, normalizedLang)
      ? options.languages[normalizedLang]
      : undefined;
  const keys = [...new Set([...Object.keys(CORE_DICT), ...Object.keys(extra)])];
  const own = (record: object | undefined, key: string): boolean =>
    !!record && Object.prototype.hasOwnProperty.call(record, key);

  const t = (key: K | keyof typeof CORE_DICT): string => {
    const name = String(key);
    if (own(langDict, name) && typeof langDict![name] === "string" && langDict![name] !== "") {
      return langDict![name] as string;
    }
    const entry = own(extra, name) ? extra[name] : own(CORE_DICT, name) ? CORE_DICT[name] : undefined;
    if (!entry) return name;
    return isZh ? entry[0] : entry[1];
  };

  return {
    lang,
    isZh,
    t,
    has: (key: string) => own(CORE_DICT, key) || own(extra, key),
    keys,
  };
}

/**
 * Resolve the current build shell language.
 * Server builds use SITE_LANG; in the browser SITE_LANG is not available, so
 * read the server-rendered <html data-colophon-build-lang="…"> first.
 */
export function resolveBuildLang(fallback: string): string {
  const env = typeof process !== "undefined" ? process.env?.SITE_LANG : undefined;
  if (typeof env === "string" && env.trim()) return env.trim();
  if (typeof document !== "undefined") {
    const fromDom = document.documentElement?.dataset?.colophonBuildLang;
    if (typeof fromDom === "string" && fromDom.trim()) return fromDom.trim();
  }
  return fallback;
}
