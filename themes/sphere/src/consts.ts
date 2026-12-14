import { isZh, t } from "./i18n"
import profile from "./data/profile.json"
import siteOptions from "./data/site.json"

import type { Site, Page, Links, Socials } from "@types"

const isSafeLink = (href: string): boolean => {
  const clean = href.trim()
  return (
    (clean.startsWith("/") && !clean.startsWith("//")) ||
    /^https?:\/\//i.test(clean) ||
    /^mailto:/i.test(clean)
  )
}

const isSafeAssetUrl = (href: string): boolean => {
  const clean = href.trim()
  return (clean.startsWith("/") && !clean.startsWith("//")) || /^https?:\/\//i.test(clean)
}

const rawOptions = siteOptions as Record<string, unknown>

// Global
export const SITE: Site = {
  TITLE: profile.name || (isZh ? "我的网站" : "My Site"),
  DESCRIPTION: profile.tagline || profile.bio || profile.name || (isZh ? "个人网站" : "Personal site"),
  AUTHOR: profile.name || "",
}

// Work Page
export const WORK: Page = {
  TITLE: t("work"),
  DESCRIPTION: t("workDesc"),
}

// Posts Page
export const BLOG: Page = {
  TITLE: t("posts"),
  DESCRIPTION: t("postsDesc"),
}

// Archive Page
export const ARCHIVE: Page = {
  TITLE: t("archive"),
  DESCRIPTION: t("archiveDesc"),
}

// Tags Page
export const TAGS: Page = {
  TITLE: t("tags"),
  DESCRIPTION: t("tagsDesc"),
}

// Projects Page
export const PROJECTS: Page = {
  TITLE: t("projects"),
  DESCRIPTION: t("projectsDesc"),
}

// About Page
export const ABOUT: Page = {
  TITLE: t("about"),
  DESCRIPTION: profile.bio || profile.tagline || t("aboutDesc"),
}

// Search Page
export const SEARCH: Page = {
  TITLE: t("search"),
  DESCRIPTION: t("searchDesc"),
}

// Links
const defaultLinks: Links = [
  {
    TEXT: t("home"),
    HREF: "/",
  },
  {
    TEXT: t("posts"),
    HREF: "/posts/",
  },
  {
    TEXT: t("archive"),
    HREF: "/archive/",
  },
  {
    TEXT: t("projects"),
    HREF: "/projects/",
  },
  {
    TEXT: t("about"),
    HREF: "/about/",
  },
]

/** 学生自己排的菜单优先（site.json#menu），否则用主题默认 */
export const LINKS: Links = (() => {
  const raw = rawOptions.menu
  if (!Array.isArray(raw) || raw.length === 0) return defaultLinks
  const links = raw
    .filter(
      (item): item is { label: string; href: string } =>
        Boolean(item) &&
        typeof item.label === "string" &&
        typeof item.href === "string" &&
        item.label.trim() !== "" &&
        isSafeLink(item.href),
    )
    .map((item) => ({ TEXT: item.label, HREF: item.href.trim() }))
  return links.length > 0 ? links : defaultLinks
})()

const rawLang = String((rawOptions.lang as string | undefined) ?? "zh_CN")
export const siteLang = rawLang.replace("_", "-")

const ogLocaleMap: Record<string, string> = {
  zh_cn: "zh_CN",
  zh_tw: "zh_TW",
  en: "en_US",
  en_us: "en_US",
  en_gb: "en_GB",
}
export const siteOgLocale = ogLocaleMap[rawLang.toLowerCase()] ?? rawLang.replace("-", "_")

export const siteVerification = ((rawOptions.verification ?? {}) as {
  google?: string
  bing?: string
})

const rawFeatures = (rawOptions.features ?? {}) as { robots?: boolean; rss?: boolean }
export const siteFeatures = {
  robots: rawFeatures.robots !== false,
  rss: rawFeatures.rss !== false,
}

const rawPostsPerPage = Number(rawOptions.postsPerPage)
export const sitePostsPerPage =
  Number.isFinite(rawPostsPerPage) && rawPostsPerPage >= 1 ? Math.floor(rawPostsPerPage) : 8

const rawHue = rawOptions.themeColorHue
export const siteThemeHue =
  typeof rawHue === "number" && Number.isFinite(rawHue) && rawHue >= 0 && rawHue <= 360
    ? rawHue
    : null

const rawIdentity = (rawOptions.identity ?? {}) as {
  logo?: string
  favicon?: string
  footer?: string
}
export const siteIdentity = {
  logo: typeof rawIdentity.logo === "string" && isSafeAssetUrl(rawIdentity.logo) ? rawIdentity.logo.trim() : "",
  favicon: typeof rawIdentity.favicon === "string" && isSafeAssetUrl(rawIdentity.favicon) ? rawIdentity.favicon.trim() : "",
  footer: typeof rawIdentity.footer === "string" ? rawIdentity.footer : "",
}

const rawAnalytics = (rawOptions.analytics ?? {}) as {
  id?: unknown
  showOnSite?: unknown
}
export const siteAnalytics = {
  id: typeof rawAnalytics.id === "string" && /^[a-z0-9-]+$/i.test(rawAnalytics.id.trim()) ? rawAnalytics.id.trim() : "",
  showOnSite: rawAnalytics.showOnSite === true,
}

const socialIconFor = (name: string): string => {
  const key = name.toLowerCase()
  if (key.includes("github")) return "github"
  if (key.includes("mail") || key.includes("email")) return "email"
  if (key.includes("linkedin")) return "linkedin"
  if (key.includes("twitter") || key === "x") return "twitter-x"
  return "github"
}

const isSafeHref = (href: string): boolean => /^(https?:\/\/|mailto:)/i.test(href.trim())

const displaySocialText = (url: string, fallback: string): string => {
  const clean = url.trim().replace(/^mailto:/i, "")
  try {
    const parsed = new URL(url)
    return parsed.hostname + (parsed.pathname !== "/" ? parsed.pathname : "")
  } catch {
    return clean || fallback
  }
}

// Socials from profile.json
export const SOCIALS: Socials = (() => {
  const list: Socials = []
  const rawSocial = Array.isArray(profile.social) ? profile.social : []
  for (const item of rawSocial) {
    if (!item || typeof item.name !== "string" || typeof item.url !== "string") continue
    if (!isSafeHref(item.url)) continue
    list.push({
      NAME: item.name,
      ICON: socialIconFor(item.name),
      TEXT: displaySocialText(item.url, item.name),
      HREF: item.url.trim(),
    })
  }
  if (
    typeof profile.email === "string" &&
    profile.email.trim() &&
    !list.some((item) => item.HREF.toLowerCase().startsWith("mailto:"))
  ) {
    list.push({
      NAME: "Email",
      ICON: "email",
      TEXT: profile.email.trim(),
      HREF: `mailto:${profile.email.trim()}`,
    })
  }
  return list
})()
