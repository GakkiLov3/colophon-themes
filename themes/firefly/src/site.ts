import profile from "./data/profile.json";
import siteOptions from "./data/site.json";
import { resolveBuildLang } from "./_colophon/i18n";
import { resolveSiteLanguages } from "./_colophon/multilingual";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";

const raw = siteOptions as Record<string, any>;
export const siteBuildLang = resolveBuildLang(String(raw.lang ?? "zh_CN"));
export const siteDefaultLanguage = String(raw.lang ?? "zh_CN");
export const siteLanguages = resolveSiteLanguages(siteDefaultLanguage, process.env.SITE_LANGUAGES);
export const siteTitle = profile.name || "My Site";
export const siteDescription = profile.tagline || profile.bio || "";
export const profileData = profile;
export const siteRss = raw.features?.rss !== false;
export const siteRobots = raw.features?.robots !== false;
export const siteKatex = raw.features?.katex !== false;
export const siteVerification = {
  google: typeof raw.verification?.google === "string" ? raw.verification.google : "",
  bing: typeof raw.verification?.bing === "string" ? raw.verification.bing : "",
};
export const siteAnalytics = {
  id: typeof raw.analytics?.id === "string" && /^[a-z0-9-]+$/i.test(raw.analytics.id.trim()) ? raw.analytics.id.trim() : "",
  showOnSite: raw.analytics?.showOnSite === true,
};
export const siteShareImage =
  typeof raw.shareImage === "string" && isSafeAssetUrl(raw.shareImage) ? raw.shareImage.trim() : "";
export const siteIdentity = {
  logo: typeof raw.identity?.logo === "string" && isSafeAssetUrl(raw.identity.logo) ? raw.identity.logo.trim() : "",
  favicon: typeof raw.identity?.favicon === "string" && isSafeAssetUrl(raw.identity.favicon) ? raw.identity.favicon.trim() : "",
  footer: typeof raw.identity?.footer === "string" ? raw.identity.footer : "",
};
export const siteThemeHue =
  typeof raw.themeColorHue === "number" && Number.isFinite(raw.themeColorHue) && raw.themeColorHue >= 0 && raw.themeColorHue <= 360
    ? raw.themeColorHue
    : 160;
const rawPerPage = Number(raw.postsPerPage);
export const sitePostsPerPage = Number.isFinite(rawPerPage) ? Math.min(50, Math.max(1, Math.floor(rawPerPage))) : 8;
export const siteBannerImage =
  typeof raw.banner?.src === "string" && isSafeAssetUrl(raw.banner.src) ? raw.banner.src.trim() : "";
export const siteBannerPosition = raw.banner?.position === "top" || raw.banner?.position === "center" ? raw.banner.position : "center";

export const menuLinks: { path: string; title: string }[] = (() => {
  const fallback = [
    { path: "/", title: "" },
    { path: "/posts/", title: "" },
    { path: "/projects/", title: "" },
    { path: "/notes/", title: "" },
    { path: "/archive/", title: "" },
    { path: "/about/", title: "" },
  ];
  const rawMenu = raw.menu;
  if (!Array.isArray(rawMenu) || rawMenu.length === 0) return fallback;
  const links = rawMenu
    .filter((item: any) => item && typeof item.label === "string" && item.label.trim() && typeof item.href === "string" && isSafeLink(item.href))
    .map((item: any) => ({ path: item.href.trim(), title: item.label.trim() }));
  return links.length > 0 ? links : fallback;
})();
