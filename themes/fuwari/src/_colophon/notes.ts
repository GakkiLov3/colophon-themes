/**
 * 小笺（notes）共享实现：唯一的数据规范化、排序、分组、日历矩阵、
 * 标签 slug 与 URL / 导航判断。主题只负责布局与视觉，不要各自复制这些规则。
 *
 * 内容契约：src/content/notes/*.md 扁平文件，frontmatter 只有 date / tags，
 * 正文是 Markdown；没有 title / description / cover。
 */

export interface NoteEntryLike {
  slug?: string | null;
  id?: string | null;
  body?: string | null;
  data?: {
    date?: unknown;
    tags?: unknown;
  } | null;
}

export interface SiteNote {
  slug: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  body: string;
}

export interface NoteTagSummary {
  slug: string;
  label: string;
  count: number;
}

export interface NoteTagRef {
  tag: string;
  slug: string;
}

export interface NoteDisplay {
  slug: string;
  date: string;
  tags: NoteTagRef[];
  body: string;
}

export interface NoteDayGroup {
  date: string;
  label: string;
  notes: NoteDisplay[];
}

export interface NoteMonthGroup {
  month: string;
  label: string;
  days: NoteDayGroup[];
}

export interface NoteCalendarCell {
  date: string;
  day: number;
  count: number;
}

export interface NoteCalendarMonth {
  month: string;
  label: string;
  weekdays: string[];
  /** 每行 7 格，空位为 null；周一开始 */
  weeks: (NoteCalendarCell | null)[][];
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function dateFromParts(year: number, month: number, day: number): string | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/**
 * 把 frontmatter 的 date 归一为 YYYY-MM-DD。
 * 接受带引号 / 未加引号的字符串，也接受 YAML 解析出的 Date（按 UTC 取日期）。
 * 非法值返回空字符串，调用方跳过该条而不是让整站构建失败。
 */
export function normalizeNoteDate(value: unknown): string {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return dateFromParts(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate()) ?? "";
  }
  if (typeof value !== "string") return "";
  const raw = value.trim();
  const match = raw.match(DATE_RE);
  if (!match) return "";
  return dateFromParts(Number(match[1]), Number(match[2]), Number(match[3])) ?? "";
}

/** 标签 trim、去空、去重，保持原顺序；非数组或缺失返回 [] */
export function cleanNoteTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const tag = item.trim();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out;
}

/** 从 Astro collection entry（或任意形状）生成规范小笺；日期非法返回 null */
export function normalizeNote(entry: NoteEntryLike | null | undefined): SiteNote | null {
  if (!entry) return null;
  const rawSlug = String(entry.slug ?? entry.id ?? "").trim();
  const slug = rawSlug.replace(/\.md$/i, "").split("/").filter(Boolean).pop() ?? "";
  const date = normalizeNoteDate(entry.data?.date);
  if (!slug || !date) return null;
  return {
    slug,
    date,
    tags: cleanNoteTags(entry.data?.tags),
    body: typeof entry.body === "string" ? entry.body : "",
  };
}

/** 排序：date 倒序，同日 slug 倒序（新创建的在前）；不修改入参 */
export function sortNotes<T extends { date: string; slug: string }>(notes: readonly T[]): T[] {
  return [...notes].sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
}

export function normalizeNotes(entries: readonly (NoteEntryLike | null | undefined)[]): SiteNote[] {
  const notes: SiteNote[] = [];
  for (const entry of entries) {
    const note = normalizeNote(entry);
    if (note) notes.push(note);
  }
  return sortNotes(notes);
}

/** 安全单段标签 slug；`A/B` 与 `A B` 都规范化为 `a-b` 并合并 */
export function noteTagSlug(tag: string): string {
  const cleaned = String(tag ?? "")
    .trim()
    .toLowerCase()
    .replace(/#/g, "-sharp-")
    .replace(/\+/g, "-plus-")
    .replace(/[/\\?%?#\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return !cleaned || cleaned === "." || cleaned === ".." ? "tag" : cleaned;
}

export function noteTagRefs(tags: readonly string[]): NoteTagRef[] {
  const seen = new Set<string>();
  const refs: NoteTagRef[] = [];
  for (const tag of tags) {
    const clean = tag.trim();
    if (!clean) continue;
    const slug = noteTagSlug(clean);
    // 同一标签 slug 只保留一个条目（例如 A/B 与 A B）
    if (seen.has(slug)) continue;
    seen.add(slug);
    refs.push({ tag: clean, slug });
  }
  return refs;
}

/** 全部标签索引（按 slug 合并计数；显示文案取排序后第一个原始写法） */
export function listNoteTags(notes: readonly SiteNote[]): NoteTagSummary[] {
  const bySlug = new Map<string, { labels: Set<string>; count: number }>();
  for (const note of sortNotes(notes)) {
    for (const ref of noteTagRefs(note.tags)) {
      const entry = bySlug.get(ref.slug) ?? { labels: new Set<string>(), count: 0 };
      entry.labels.add(ref.tag);
      entry.count += 1;
      bySlug.set(ref.slug, entry);
    }
  }
  return [...bySlug.entries()]
    .map(([slug, entry]) => ({
      slug,
      label: [...entry.labels].sort((a, b) => a.localeCompare(b))[0] ?? slug,
      count: entry.count,
    }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function notesWithTagSlug(notes: readonly SiteNote[], slug: string): SiteNote[] {
  const target = slug.trim().toLowerCase();
  return sortNotes(notes).filter((note) => note.tags.some((tag) => noteTagSlug(tag) === target));
}

export function notesWithTag(notes: readonly SiteNote[], tag: string): SiteNote[] {
  const target = tag.trim().toLowerCase();
  return sortNotes(notes).filter((note) =>
    note.tags.some((item) => item.trim().toLowerCase() === target),
  );
}

const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ZH_WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function isZhLang(lang: string): boolean {
  return String(lang || "").toLowerCase().startsWith("zh");
}

function parseMonth(month: string): { year: number; month: number } | null {
  const match = String(month ?? "").match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const m = Number(match[2]);
  if (m < 1 || m > 12) return null;
  return { year, month: m };
}

/** 月份标题：zh → 2026年12月；en/其他 → December 2026 */
export function formatNoteMonth(month: string, lang = "zh_CN"): string {
  const parsed = parseMonth(month);
  if (!parsed) return month;
  return isZhLang(lang)
    ? `${parsed.year}年${parsed.month}月`
    : `${EN_MONTHS[parsed.month - 1]} ${parsed.year}`;
}

/** 日期标签：zh → 12月16日；en/其他 → Dec 16 */
export function formatNoteDay(date: string, lang = "zh_CN"): string {
  const match = String(date ?? "").match(DATE_RE);
  if (!match) return date;
  const month = Number(match[2]);
  const day = Number(match[3]);
  return isZhLang(lang) ? `${month}月${day}日` : `${EN_MONTHS_SHORT[month - 1]} ${day}`;
}

export function noteWeekdays(lang = "zh_CN"): string[] {
  return isZhLang(lang) ? [...ZH_WEEKDAYS] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
}

/** 按「月 → 日」聚合，排序与 sortNotes 一致 */
export function groupNotesByMonth(notes: readonly SiteNote[], lang = "zh_CN"): NoteMonthGroup[] {
  const sorted = sortNotes(notes);
  const months: NoteMonthGroup[] = [];
  for (const note of sorted) {
    const month = note.date.slice(0, 7);
    let monthGroup = months[months.length - 1];
    if (!monthGroup || monthGroup.month !== month) {
      monthGroup = { month, label: formatNoteMonth(month, lang), days: [] };
      months.push(monthGroup);
    }
    let dayGroup = monthGroup.days[monthGroup.days.length - 1];
    if (!dayGroup || dayGroup.date !== note.date) {
      dayGroup = { date: note.date, label: formatNoteDay(note.date, lang), notes: [] };
      monthGroup.days.push(dayGroup);
    }
    dayGroup.notes.push({
      slug: note.slug,
      date: note.date,
      tags: noteTagRefs(note.tags),
      body: note.body,
    });
  }
  return months;
}

/** 为有内容的月份生成周日历（周一开始，每行 7 格）；无小笺时返回 [] */
export function buildNoteCalendar(notes: readonly SiteNote[], lang = "zh_CN"): NoteCalendarMonth[] {
  const counts = new Map<string, number>();
  for (const note of notes) counts.set(note.date, (counts.get(note.date) ?? 0) + 1);
  const months = [...new Set(notes.map((note) => note.date.slice(0, 7)))].sort((a, b) => b.localeCompare(a));
  const weekdays = noteWeekdays(lang);
  return months.map((month) => {
    const parsed = parseMonth(month);
    if (!parsed) {
      return { month, label: month, weekdays, weeks: [] };
    }
    const first = new Date(Date.UTC(parsed.year, parsed.month - 1, 1));
    const daysInMonth = new Date(Date.UTC(parsed.year, parsed.month, 0)).getUTCDate();
    // getUTCDay(): 0=周日; 转成周一起始偏移 0=周一
    const leading = (first.getUTCDay() + 6) % 7;
    const cells: (NoteCalendarCell | null)[] = Array.from({ length: leading }, () => null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = `${parsed.year}-${pad2(parsed.month)}-${pad2(day)}`;
      cells.push({ date, day, count: counts.get(date) ?? 0 });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    const weeks: (NoteCalendarCell | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return { month, label: formatNoteMonth(month, lang), weekdays, weeks };
  });
}

/** 规范化 base（保留结尾斜杠），用于拼接站内路径 */
export function normalizeNoteBase(baseUrl: string): string {
  const raw = String(baseUrl || "/").trim();
  if (!raw || raw === "/") return "/";
  return `/${raw.replace(/^\/+|\/+$/g, "")}/`;
}

export function noteHref(baseUrl: string, subpath = ""): string {
  const base = normalizeNoteBase(baseUrl);
  const clean = String(subpath || "").replace(/^\/+|\/+$/g, "");
  return clean ? `${base}${clean}/` : base;
}

export function notesIndexHref(baseUrl: string): string {
  return noteHref(baseUrl, "notes/");
}

export function noteTagHref(baseUrl: string, slug: string): string {
  return noteHref(baseUrl, `notes/tag/${encodeURIComponent(noteTagSlug(slug))}/`);
}

/** 导航高亮：仅在当前路径就是该链接或其子页时返回 true */
export function isNoteNavActive(href: string, currentPath: string, baseUrl = "/"): boolean {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  const base = normalizeNoteBase(baseUrl);
  const current = String(currentPath || "/").replace(/\/+$/, "/");
  const target = String(href || "/").replace(/\/+$/, "/");
  if (target === base) return current === base;
  return current === target || current.startsWith(target);
}
