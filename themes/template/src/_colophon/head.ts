/**
 * Shared <head> data builder for every Colophon theme.
 *
 * Themes only pass their copy/labels; canonical URL, Open Graph, Twitter Card,
 * JSON-LD and locale normalization live here so they cannot drift.
 */

export interface HeadInput {
  siteOrigin: string | URL;
  pathname: string;
  baseUrl: string;
  siteTitle: string;
  siteDescription?: string | undefined;
  title: string;
  headline?: string | undefined;
  description?: string | undefined;
  lang: string;
  authorName: string;
  profileUrl?: string | undefined;
  /** Article cover (used only on article pages when safe and non-empty). */
  shareImage?: string | undefined;
  /** Site-level share image from src/data/site.json#shareImage. */
  siteShareImage?: string | undefined;
  defaultShareImage: string;
  isArticle?: boolean | undefined;
  publishedDate?: string | Date | undefined;
  updatedDate?: string | Date | undefined;
  tags?: string[] | undefined;
  robots?: boolean | undefined;
  rss?: boolean | undefined;
  rssPath?: string | undefined;
  prevUrl?: string | undefined;
  nextUrl?: string | undefined;
}

export interface HeadResult {
  canonicalUrl: string;
  shareImageUrl: string;
  ogLocale: string;
  htmlLang: string;
  jsonLd: Record<string, unknown>;
  serializedJsonLd: string;
  rssUrl: string;
  siteRootUrl: string;
  prevUrl?: string | undefined;
  nextUrl?: string | undefined;
}

/** Normalize a language code for <html lang> (zh_CN -> zh-CN). */
export function toHtmlLang(lang: string): string {
  return String(lang || "zh_CN").replace(/_/g, "-");
}

/** Map Colophon language codes to Open Graph locale values (en -> en_US). */
export function toOgLocale(lang: string): string {
  const key = String(lang || "").toLowerCase();
  const map: Record<string, string> = {
    zh_cn: "zh_CN",
    zh_tw: "zh_TW",
    zh_hk: "zh_HK",
    en: "en_US",
    en_us: "en_US",
    en_gb: "en_GB",
    ko: "ko_KR",
    ja: "ja_JP",
    es: "es_ES",
    id: "id_ID",
    th: "th_TH",
    tr: "tr_TR",
    vi: "vi_VN",
  };
  return map[key] ?? String(lang || "en").replace("-", "_");
}

/**
 * Turn a student-provided path or absolute URL into an absolute URL that
 * respects BASE_PATH. Rejects protocol-relative trickery; callers still run
 * their own safe-URL whitelist before passing values in.
 */
export function isSafeResourceUrl(input: string): boolean {
  const trimmed = String(input || "").trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("//")) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return false;
  return trimmed.startsWith("/");
}

export function resolveAbsoluteUrl(input: string, siteOrigin: string | URL, baseUrl: string): string {
  const trimmed = String(input || "").trim();
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const baseNoSlash = base.replace(/\/+$/, "");
  const fallback = new URL(base, siteOrigin).href;
  if (!trimmed) return fallback;
  if (trimmed.startsWith("//")) return fallback;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return fallback;
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  let fullPath: string;
  if (base !== "/" && (cleanPath === baseNoSlash || cleanPath === base)) fullPath = base;
  else if (cleanPath.startsWith(base)) fullPath = cleanPath;
  else fullPath = `${baseNoSlash}${cleanPath}`;
  return new URL(fullPath, siteOrigin).href;
}

function normalizeDate(value: string | Date | undefined): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime()) && /T|Z/.test(value)) return parsed.toISOString();
  return value;
}

/** Serialize JSON-LD with the mandatory HTML/JS-safe escapes. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildHead(input: HeadInput): HeadResult {
  const siteOrigin = input.siteOrigin;
  const base = input.baseUrl.endsWith("/") ? input.baseUrl : `${input.baseUrl}/`;
  const baseNoSlash = base.replace(/\/+$/, "");
  const rawPath = input.pathname || "/";
  let pathname = rawPath;
  if (base !== "/" && rawPath !== base && rawPath !== baseNoSlash && !rawPath.startsWith(base)) {
    pathname = `${baseNoSlash}${rawPath.startsWith("/") ? rawPath : `/${rawPath}`}`;
  } else if (base !== "/" && rawPath === baseNoSlash) {
    pathname = base;
  }
  const canonicalUrl = new URL(pathname, siteOrigin).href;
  const htmlLang = toHtmlLang(input.lang);
  const ogLocale = toOgLocale(input.lang);
  const pageTitle = input.title || input.siteTitle;
  const headline = input.headline || input.title || input.siteTitle;
  const description = (input.description || input.siteDescription || pageTitle).trim();
  const safeShare = (value: string | undefined): string => {
    const trimmed = String(value ?? "").trim();
    return trimmed && isSafeResourceUrl(trimmed) ? trimmed : "";
  };
  const themeDefaultShare = safeShare(input.defaultShareImage);
  const effectiveDefaultShare = safeShare(input.siteShareImage) || themeDefaultShare;
  const suppliedShare = safeShare(input.shareImage);
  // og:image priority: article cover -> site.json#shareImage -> theme default.
  // Non-article pages always use the effective default share image.
  const rawShare = (input.isArticle && suppliedShare) || effectiveDefaultShare;
  const shareImageUrl = resolveAbsoluteUrl(rawShare, siteOrigin, base);
  const siteRootUrl = resolveAbsoluteUrl("/", siteOrigin, base);
  const rssUrl = resolveAbsoluteUrl(input.rssPath || "/rss.xml", siteOrigin, base);
  const resolveNavLink = (value: string | undefined): string | undefined => {
    const trimmed = String(value ?? "").trim();
    if (!trimmed || trimmed.startsWith("//")) return undefined;
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return undefined;
    return resolveAbsoluteUrl(trimmed, siteOrigin, base);
  };
  const prevUrl = resolveNavLink(input.prevUrl);
  const nextUrl = resolveNavLink(input.nextUrl);
  const isArticle = Boolean(input.isArticle);
  const published = normalizeDate(input.publishedDate);
  const updated = normalizeDate(input.updatedDate);

  const jsonLd: Record<string, unknown> = isArticle
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline,
        description,
        url: canonicalUrl,
        image: shareImageUrl,
        ...(published ? { datePublished: published } : {}),
        ...(updated ? { dateModified: updated } : {}),
        ...(input.tags && input.tags.length > 0 ? { keywords: input.tags } : {}),
        inLanguage: htmlLang,
        author: {
          "@type": "Person",
          name: input.authorName || input.siteTitle,
          url: input.profileUrl || siteRootUrl,
        },
        publisher: { "@type": "Organization", name: input.siteTitle },
      }
    : {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: input.siteTitle,
        description: input.siteDescription || description,
        url: siteRootUrl,
        inLanguage: htmlLang,
      };

  return {
    canonicalUrl,
    shareImageUrl,
    ogLocale,
    htmlLang,
    jsonLd,
    serializedJsonLd: serializeJsonLd(jsonLd),
    rssUrl,
    siteRootUrl,
    prevUrl,
    nextUrl,
  };
}
