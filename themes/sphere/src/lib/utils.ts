import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { isZh } from "../i18n"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date) {
  return Intl.DateTimeFormat(isZh ? "zh-CN" : "en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date)
}

export function readingTime(html: string) {
  const textOnly = html.replace(/<[^>]+>/g, "").trim()
  const cjkChars = (textOnly.match(/[\u4e00-\u9fff]/g) ?? []).length
  const nonCjkWords = textOnly
    .replace(/[\u4e00-\u9fff]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length
  const minutes = Math.max(1, Math.round(cjkChars / 350 + nonCjkWords / 200))
  return isZh ? `约 ${minutes} 分钟阅读` : `${minutes} min read`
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
