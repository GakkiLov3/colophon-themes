import type { AstroExpressiveCodeOptions } from "astro-expressive-code";
import type { SiteConfig } from "@/types";
import { isZh, t } from "./i18n";
import { resolveBuildLang } from "./_colophon/i18n";
import { resolveSiteLanguages } from "./_colophon/multilingual";
import profile from "./data/profile.json";
import siteOptions from "./data/site.json";

const isSafeLink = (href: string): boolean => {
	const clean = href.trim();
	return (
		(clean.startsWith("/") && !clean.startsWith("//")) ||
		/^https?:\/\//i.test(clean) ||
		/^mailto:/i.test(clean)
	);
};

export const isSafeAssetUrl = (href: string): boolean => {
	const clean = href.trim();
	return (clean.startsWith("/") && !clean.startsWith("//")) || /^https?:\/\//i.test(clean);
};

const rawOptions = siteOptions as Record<string, unknown>;
const rawShareImage = rawOptions.shareImage;
export const siteShareImage =
	typeof rawShareImage === "string" && isSafeAssetUrl(rawShareImage) ? rawShareImage.trim() : "";
const rawIdentity = (rawOptions.identity ?? {}) as { logo?: string; favicon?: string; footer?: string };
export const siteIdentity = {
	logo: typeof rawIdentity.logo === "string" && isSafeAssetUrl(rawIdentity.logo) ? rawIdentity.logo.trim() : "",
	favicon: typeof rawIdentity.favicon === "string" && isSafeAssetUrl(rawIdentity.favicon) ? rawIdentity.favicon.trim() : "",
	footer: typeof rawIdentity.footer === "string" ? rawIdentity.footer : "",
};
const rawAnalytics = (rawOptions.analytics ?? {}) as { id?: unknown; showOnSite?: unknown };
export const siteAnalytics = {
	id: typeof rawAnalytics.id === "string" && /^[a-z0-9-]+$/i.test(rawAnalytics.id.trim()) ? rawAnalytics.id.trim() : "",
	showOnSite: rawAnalytics.showOnSite === true,
};

export const siteVerification = ((siteOptions as {
	verification?: { google?: string; bing?: string };
}).verification ?? {}) as { google?: string; bing?: string };

export const siteFeatures = {
	robots: (siteOptions as { features?: { robots?: boolean } }).features?.robots !== false,
	rss: (siteOptions as { features?: { rss?: boolean } }).features?.rss !== false,
	katex: (siteOptions as { features?: { katex?: boolean } }).features?.katex !== false,
};

const rawPostsPerPage = Number((siteOptions as { postsPerPage?: unknown }).postsPerPage);
export const sitePostsPerPage =
	Number.isFinite(rawPostsPerPage) && rawPostsPerPage >= 1 ? Math.floor(rawPostsPerPage) : 10;

const rawHue = (siteOptions as { themeColorHue?: unknown }).themeColorHue;
export const siteThemeHue =
	typeof rawHue === "number" && Number.isFinite(rawHue) && rawHue >= 0 && rawHue <= 360
		? rawHue
		: null;

const rawLangOption = String((siteOptions as { lang?: string }).lang ?? "zh_CN");
export const siteBuildLang = resolveBuildLang(rawLangOption);
export const siteDefaultLanguage = rawLangOption;
export const siteLanguages = resolveSiteLanguages(rawLangOption, process.env?.SITE_LANGUAGES);
const rawLang = siteBuildLang;
const ogLocaleMap: Record<string, string> = {
	zh_cn: "zh_CN",
	zh_tw: "zh_TW",
	en: "en_US",
	en_us: "en_US",
	en_gb: "en_GB",
};
const resolvedOgLocale = ogLocaleMap[rawLang.toLowerCase()] ?? rawLang.replace("-", "_");

export const siteConfig: SiteConfig = {
	// ! Please remember to replace the following site property with your own domain, used in astro.config.ts
	url: process.env.SITE_URL || "https://example.com/",
	/*
		- Used to construct the meta title property found in src/components/BaseHead.astro L:11
		- The webmanifest name found in astro.config.ts L:42
		- The link value found in src/components/layout/Header.astro L:35
		- In the footer found in src/components/layout/Footer.astro L:12
	*/
	title: profile.name || (isZh ? "我的网站" : "My Site"),
	// Used as both a meta property (src/components/BaseHead.astro L:31 + L:49) & JSON-LD author
	author: profile.name || "",
	// Used as the default description meta property and webmanifest description
	description: profile.tagline || profile.bio || "",
	// HTML lang property, found in src/layouts/Base.astro L:18 & astro.config.ts L:48
	lang: rawLang,
	// Meta property, found in src/components/BaseHead.astro L:42
	ogLocale: resolvedOgLocale,
	// Determines whether to show the logo in the templates header
	showLogo: true,
	// Date.prototype.toLocaleDateString() parameters, found in src/utils/date.ts.
	date: {
		options: {
			day: "numeric",
			month: "short",
			year: "numeric",
		},
	},
};

// Used to generate links in both the Header & Footer.
// Colophon 学生自己排的菜单优先；没有就用主题默认入口。
const defaultMenu: { path: string; title: string }[] = [
	{ path: "/", title: t("home") },
	{ path: "/posts/", title: t("posts") },
	{ path: "/archive/", title: t("archive") },
	{ path: "/projects/", title: t("projects") },
	{ path: "/notes/", title: t("notes") },
	{ path: "/about/", title: t("about") },
];

export const menuLinks: { path: string; title: string }[] = (() => {
	const raw = rawOptions.menu;
	if (!Array.isArray(raw) || raw.length === 0) return defaultMenu;
	const links = raw
		.filter(
			(item): item is { label: string; href: string } =>
				Boolean(item) &&
				typeof item.label === "string" &&
				typeof item.href === "string" &&
				item.label.trim() !== "" &&
				isSafeLink(item.href),
		)
		.map((item) => ({ path: item.href.trim(), title: item.label }));
	return links.length > 0 ? links : defaultMenu;
})();

// https://expressive-code.com/reference/configuration/
export const expressiveCodeOptions: AstroExpressiveCodeOptions = {
	styleOverrides: {
		borderRadius: "4px",
		codeFontFamily:
			'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
		codeFontSize: "0.875rem",
		codeLineHeight: "1.7142857rem",
		codePaddingInline: "1rem",
		frames: {
			frameBoxShadowCssValue: "none",
		},
		uiLineHeight: "inherit",
	},
	themeCssSelector(theme, { styleVariants }) {
		// If one dark and one light theme are available
		// generate theme CSS selectors compatible with cactus-theme dark mode switch
		if (styleVariants.length >= 2) {
			const baseTheme = styleVariants[0]?.theme;
			const altTheme = styleVariants.find((v) => v.theme.type !== baseTheme?.type)?.theme;
			if (theme === baseTheme || theme === altTheme) return `[data-theme='${theme.type}']`;
		}
		// return default selector
		return `[data-theme="${theme.name}"]`;
	},
	// One dark, one light theme => https://expressive-code.com/guides/themes/#available-themes
	themes: ["dracula", "github-light"],
	useThemedScrollbars: false,
};
