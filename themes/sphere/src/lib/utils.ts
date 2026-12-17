import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatReadingMinutes, siteLanguage, toIntlLocale } from "../i18n"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date, lang: string = siteLanguage) {
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }
  try {
    return new Intl.DateTimeFormat(toIntlLocale(lang), options).format(date)
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(date)
  }
}

export function readingTime(html: string, lang: string = siteLanguage) {
  const textOnly = html.replace(/<[^>]+>/g, "").trim()
  const cjkChars = (textOnly.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) ?? []).length
  const nonCjkWords = textOnly
    .replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length
  const minutes = Math.max(1, Math.round(cjkChars / 350 + nonCjkWords / 200))
  return formatReadingMinutes(minutes, lang)
}

export function tagToSlug(tag: string): string {
  const cleaned = tag
    .trim()
    .toLowerCase()
    .replace(/#/g, "-sharp-")
    .replace(/\+/g, "-plus-")
    .replace(/[\\/:*?"<>|%\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  return !cleaned || cleaned === "." || cleaned === ".." ? "tag" : cleaned
}

export function tagHref(tag: string): string {
  return `/tags/${encodeURIComponent(tagToSlug(tag))}/`
}

export function truncateText(str: string, maxLength: number): string {
  const ellipsis = "…"

  if (str.length <= maxLength) return str

  const trimmed = str.trimEnd()
  if (trimmed.length <= maxLength) return trimmed

  const cutoff = maxLength - ellipsis.length
  const sliced = str.slice(0, cutoff).trimEnd()

  return sliced + ellipsis
}
