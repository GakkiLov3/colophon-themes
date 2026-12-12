import { t } from "./i18n";
import siteOptions from "./data/site.json"

import type { Site, Page, Links, Socials } from "@types"

// Global
export const SITE: Site = {
  TITLE: "Astro Sphere",
  DESCRIPTION: "Welcome to Astro Sphere, a portfolio and blog for designers and developers.",
  AUTHOR: "Mark Horn",
}

// Work Page
export const WORK: Page = {
  TITLE: "Work",
  DESCRIPTION: "Places I have worked.",
}

// Blog Page
export const BLOG: Page = {
  TITLE: "Blog",
  DESCRIPTION: "Writing on topics I am passionate about.",
}

// Projects Page 
export const PROJECTS: Page = {
  TITLE: "Projects",
  DESCRIPTION: "Recent projects I have worked on.",
}

// Search Page
export const SEARCH: Page = {
  TITLE: "Search",
  DESCRIPTION: "Search all posts and projects by keyword.",
}

// Links
const defaultLinks: Links = [
  { 
    TEXT: t("home"), 
    HREF: "/", 
  },
  { 
    TEXT: t("work"), 
    HREF: "/work", 
  },
  { 
    TEXT: t("blog"), 
    HREF: "/blog", 
  },
  { 
    TEXT: t("projects"), 
    HREF: "/projects", 
  },
]

/** 学生自己排的菜单优先（site.json#menu），否则用主题默认 */
export const LINKS: Links = (() => {
  const raw = (siteOptions as { menu?: unknown }).menu
  if (!Array.isArray(raw) || raw.length === 0) return defaultLinks
  const links = raw
    .filter((item) => item && typeof item.label === "string" && typeof item.href === "string" && item.label !== "")
    .map((item) => ({ TEXT: item.label as string, HREF: item.href as string }))
  return links.length > 0 ? links : defaultLinks
})()

export const siteLang = String(((siteOptions as { lang?: string }).lang ?? "en")).replace("_", "-")

export const siteVerification = ((siteOptions as { verification?: { google?: string; bing?: string } }).verification ?? {}) as {
  google?: string
  bing?: string
}

export const siteFeatures = ((siteOptions as { features?: { robots?: boolean } }).features ?? {}) as {
  robots?: boolean
}

export const siteIdentity = ((siteOptions as { identity?: { logo?: string; favicon?: string; footer?: string } }).identity ?? {}) as {
  logo?: string
  favicon?: string
  footer?: string
}

export const siteAnalytics = ((siteOptions as { analytics?: { id?: string; showOnSite?: boolean } }).analytics ?? {}) as {
  id?: string
  showOnSite?: boolean
}

// Socials
export const SOCIALS: Socials = [
  { 
    NAME: "Email",
    ICON: "email", 
    TEXT: "markhorn.dev@gmail.com",
    HREF: "mailto:markhorn.dev@gmail.com",
  },
  { 
    NAME: "Github",
    ICON: "github",
    TEXT: "markhorn-dev",
    HREF: "https://github.com/markhorn-dev/astro-sphere"
  },
  { 
    NAME: "LinkedIn",
    ICON: "linkedin",
    TEXT: "markhorn-dev",
    HREF: "https://www.linkedin.com/in/markhorn-dev/",
  },
  { 
    NAME: "Twitter",
    ICON: "twitter-x",
    TEXT: "markhorn_dev",
    HREF: "https://twitter.com/markhorn_dev",
  },
]

