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
    : 350;
const rawPerPage = Number(raw.postsPerPage);
export const sitePostsPerPage = Number.isFinite(rawPerPage) ? Math.min(50, Math.max(1, Math.floor(rawPerPage))) : 8;

export const menuLinks: { path: string; title: string }[] = (() => {
  const fallback = [
    { path: "/", title: "" },
    { path: "/posts/", title: "" },
    { path: "/projects/", title: "" },
    { path: "/notes/", title: "" },
    { path: "/archive/", title: "" },
    { path: "/tags/", title: "" },
    { path: "/about/", title: "" },
  ];
  const rawMenu = raw.menu;
  if (!Array.isArray(rawMenu) || rawMenu.length === 0) return fallback;
  const links = rawMenu
    .filter((item: any) => item && typeof item.label === "string" && item.label.trim() && typeof item.href === "string" && isSafeLink(item.href))
    .map((item: any) => ({ path: item.href.trim(), title: item.label.trim() }));
  return links.length > 0 ? links : fallback;
})();

export const menuIconFor = (path: string): string => {
  if (path === "/" || path === "") return "icon-pantone";
  if (path.startsWith("/posts")) return "icon-file-list";
  if (path.startsWith("/projects")) return "icon-flask";
  if (path.startsWith("/notes")) return "icon-pen";
  if (path.startsWith("/archive")) return "icon-archive";
  if (path.startsWith("/tags")) return "icon-hashtag";
  if (path.startsWith("/about")) return "icon-ghost";
  return "icon-link";
};

function hslToRgbTriple(h: number, sPercent: number, lPercent: number): string {
  const hh = ((h % 360) + 360) % 360 / 360;
  const s = Math.max(0, Math.min(1, sPercent / 100));
  const l = Math.max(0, Math.min(1, lPercent / 100));
  if (s === 0) {
    const v = Math.round(l * 255);
    return `${v} ${v} ${v}`;
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hueToRgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [hueToRgb(hh + 1 / 3), hueToRgb(hh), hueToRgb(hh - 1 / 3)]
    .map((v) => Math.round(v * 255))
    .join(" ");
}

function mixRgb(a: [number, number, number], b: string, weight: number): string {
  const bv = b.split(" ").map(Number);
  return a.map((v, i) => Math.round(v * (1 - weight) + bv[i] * weight)).join(" ");
}

export const gyozaThemeCss = (() => {
  const hue = siteThemeHue;
  const accentLight = hslToRgbTriple(hue, 82, 56);
  const accentDark = hslToRgbTriple((hue + 28) % 360, 80, 72);
  const rootLight = mixRgb([250, 250, 250], accentLight, 0.05);
  const rootDark = mixRgb([0, 2, 18], accentDark, 0.12);
  return `:root{
  --color-accent: ${accentLight};
  --color-bg-root: ${rootLight};
  --color-bg-primary: 255 255 255;
  --color-bg-secondary: 244 244 245;
  --color-text-primary: 55 58 60;
  --color-text-secondary: 113 113 122;
  --color-border-primary: 228 228 231;
  --theme-hue: ${hue};
}
html[data-theme='dark']{
  --color-accent: ${accentDark};
  --color-bg-root: ${rootDark};
  --color-bg-primary: 28 28 30;
  --color-bg-secondary: 39 39 42;
  --color-text-primary: 255 255 255;
  --color-text-secondary: 209 213 219;
  --color-border-primary: 63 63 70;
}`;
})();

export const chips = profileData.social.filter((item) => item && typeof item.url === "string" && isSafeLink(item.url.trim()));
