import siteOptions from "./data/site.json";
import { createI18n, resolveBuildLang } from "./_colophon/i18n";

const raw = resolveBuildLang(String((siteOptions as { lang?: string }).lang ?? "zh_CN"));
const i18n = createI18n({ lang: raw });

export const isZh = i18n.isZh;
export const t = i18n.t;

export function formatPostCount(count: number): string {
  return isZh ? `${count} 篇文章` : `${count} ${count === 1 ? "post" : "posts"}`;
}

export function tagSlug(tag: string): string {
  const cleaned = tag
    .trim()
    .toLowerCase()
    .replace(/#/g, "-sharp-")
    .replace(/\+/g, "-plus-")
    .replace(/[\\/:*?"<>|%\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return !cleaned || cleaned === "." || cleaned === ".." ? "tag" : cleaned;
}

export function formatDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(raw.replace(/_/g, "-"), { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}
