/**
 * 小笺（notes）共享实现：唯一的数据规范化、排序、分组、热力图矩阵、
 * 月份 / 日期格式化与 URL / 导航判断。主题只负责布局与视觉，不要各自复制这些规则。
 *
 * 内容契约：src/content/notes/*.md 扁平文件，frontmatter 只有 date（YYYY-MM-DD），
 * 正文是 Markdown；没有 title / description / cover / tags。
 * 旧文件里残留的 tags 字段会被自然忽略，不参与展示或筛选。
 */

export interface NoteEntryLike {
  slug?: string | null;
  id?: string | null;
  body?: string | null;
  data?: {
    date?: unknown;
    [key: string]: unknown;
  } | null;
}

export interface SiteNote {
  slug: string;
  /** YYYY-MM-DD */
  date: string;
  body: string;
}

export interface NoteDisplay {
  slug: string;
  date: string;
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

export interface NoteHeatmapDay {
  date: string;
  count: number;
  level: NoteHeatmapLevel;
}

export type NoteHeatmapLevel = 0 | 1 | 2 | 3 | 4;

export interface NoteHeatmapMonth {
  /** YYYY-MM */
  month: string;
  /** 短月份标签：zh → 12月；其他 → Dec */
  label: string;
  /** 列索引 0–52 */
  week: number;
  /** 最后一个月靠右对齐，避免标签溢出热力图 */
  align?: "end";
}

export interface NoteHeatmap {
  /** 53 列（周，周日到周六）；窗口外的格子为 null */
  weeks: (NoteHeatmapDay | null)[][];
  months: NoteHeatmapMonth[];
  /** 周日到周六；页面只显示周一 / 周三 / 周五 */
  weekdays: string[];
  /** 热力图窗口（最近 365 天）内的小笺总数 */
  total: number;
  startDate: string;
  endDate: string;
  today: string;
}

export const NOTE_HEATMAP_WEEKS = 53;
const NOTE_HEATMAP_DAYS = 365;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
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

function isZhLang(lang: string): boolean {
  return String(lang || "").toLowerCase().startsWith("zh");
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

function formatHeatmapMonth(monthKey: string, lang: string): string {
  const parsed = parseMonth(monthKey);
  if (!parsed) return monthKey;
  return isZhLang(lang) ? `${parsed.month}月` : EN_MONTHS_SHORT[parsed.month - 1] ?? monthKey;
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
      body: note.body,
    });
  }
  return months;
}

/** 热力图强度：0 / 1 / 2 / 3–4 / ≥5 条小笺 */
export function noteHeatmapLevel(count: number): NoteHeatmapLevel {
  if (!Number.isFinite(count) || count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

/** 周日起始的星期缩写；页面只显示周一 / 周三 / 周五 */
export function noteHeatmapWeekdays(lang = "zh_CN"): string[] {
  return isZhLang(lang)
    ? ["日", "一", "二", "三", "四", "五", "六"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
}

function utcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

function addUtcDays(date: Date, days: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days));
}

/**
 * 最近 365 个日历日的小笺活动热力图，GitHub / flomo 风格：
 * - 53 列（周）× 7 行（周日到周六），窗口外的格子为 null；
 * - 没有小笺的日期也输出格子（level 0），有内容的日期按条数 0–4 级着色；
 * - 按 date 字段（YYYY-MM-DD，已是日历日）归桶，不受时区影响；
 * - 构建可能发生在 GitHub Actions（UTC），而学生所在时区的「今天」可能比 UTC 早一天：
 *   窗口末端固定取 UTC 日期 + 1 天（365 天 = UTC 今天 - 363 … UTC 今天 + 1），
 *   确保所有时区的本地今天都落在窗口内（date 不写时区，不能按构建机本地日期截断）。
 */
export function buildNoteHeatmap(
  notes: readonly SiteNote[],
  now: Date = new Date(),
  lang = "zh_CN",
): NoteHeatmap {
  const counts = new Map<string, number>();
  for (const note of notes) {
    if (!note || typeof note.date !== "string" || !DATE_RE.test(note.date)) continue;
    counts.set(note.date, (counts.get(note.date) ?? 0) + 1);
  }
  const todayDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const todayKey = utcDateKey(todayDate);
  const endDate = addUtcDays(todayDate, 1);
  const endKey = utcDateKey(endDate);
  const startDate = addUtcDays(endDate, -(NOTE_HEATMAP_DAYS - 1));
  const startKey = utcDateKey(startDate);
  const firstWeekStart = addUtcDays(startDate, -startDate.getUTCDay());

  const weeks: (NoteHeatmapDay | null)[][] = [];
  let total = 0;
  for (let week = 0; week < NOTE_HEATMAP_WEEKS; week += 1) {
    const column: (NoteHeatmapDay | null)[] = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const date = addUtcDays(firstWeekStart, week * 7 + weekday);
      const key = utcDateKey(date);
      if (key < startKey || key > endKey) {
        column.push(null);
        continue;
      }
      const count = counts.get(key) ?? 0;
      total += count;
      column.push({ date: key, count, level: noteHeatmapLevel(count) });
    }
    weeks.push(column);
  }

  const months: NoteHeatmapMonth[] = [];
  let lastMonth = "";
  for (let week = 0; week < weeks.length; week += 1) {
    const firstDay = weeks[week]?.find((day): day is NoteHeatmapDay => day !== null);
    if (!firstDay) continue;
    const monthKey = firstDay.date.slice(0, 7);
    if (monthKey === lastMonth) continue;
    lastMonth = monthKey;
    months.push({
      month: monthKey,
      label: formatHeatmapMonth(monthKey, lang),
      week,
      ...(week >= NOTE_HEATMAP_WEEKS - 2 ? { align: "end" as const } : {}),
    });
  }
  // 当前月若从周中开始，所在周的第一个有效日期可能仍是上月；
  // 最后一周之后没有下一周可补标签，因此显式补上末尾这个不满的月份。
  const endMonth = endKey.slice(0, 7);
  if (lastMonth !== endMonth) {
    let lastWeek = weeks.length - 1;
    for (let week = weeks.length - 1; week >= 0; week -= 1) {
      if (weeks[week]?.some((item) => item !== null)) {
        lastWeek = week;
        break;
      }
    }
    months.push({ month: endMonth, label: formatHeatmapMonth(endMonth, lang), week: lastWeek, align: "end" });
  }

  return {
    weeks,
    months,
    weekdays: noteHeatmapWeekdays(lang),
    total,
    startDate: startKey,
    endDate: endKey,
    today: todayKey,
  };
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

/** 导航高亮：仅在当前路径就是该链接或其子页时返回 true */
export function isNoteNavActive(href: string, currentPath: string, baseUrl = "/"): boolean {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  const base = normalizeNoteBase(baseUrl);
  const current = String(currentPath || "/").replace(/\/+$/, "/");
  const target = String(href || "/").replace(/\/+$/, "/");
  if (target === base) return current === base;
  return current === target || current.startsWith(target);
}
