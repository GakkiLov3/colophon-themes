import type { AstroExpressiveCodeOptions } from "astro-expressive-code";
import type { SiteConfig } from "@/types";
import profile from "./data/profile.json";
import siteOptions from "./data/site.json";

const identity = (siteOptions.identity ?? {}) as { logo?: string; favicon?: string; footer?: string };
export const siteIdentity = identity;
export const siteAnalytics = ((siteOptions as { analytics?: { id?: string; showOnSite?: boolean } }).analytics ?? {}) as {
	id?: string;
	showOnSite?: boolean;
};

export const siteVerification = ((siteOptions as {
	verification?: { google?: string; bing?: string };
}).verification ?? {}) as { google?: string; bing?: string };

export const siteFeatures = ((siteOptions as {
	features?: { robots?: boolean; rss?: boolean };
}).features ?? {}) as { robots?: boolean; rss?: boolean };

export const siteConfig: SiteConfig = {
	// ! Please remember to replace the following site property with your own domain, used in astro.config.ts
	url: process.env.SITE_URL || "https://example.com/",
	/*
		- Used to construct the meta title property found in src/components/BaseHead.astro L:11
		- The webmanifest name found in astro.config.ts L:42
		- The link value found in src/components/layout/Header.astro L:35
		- In the footer found in src/components/layout/Footer.astro L:12
	*/
	title: profile.name || "我的网站",
	// Used as both a meta property (src/components/BaseHead.astro L:31 + L:49) & the generated satori png (src/pages/og-image/[slug].png.ts)
	author: profile.name || "",
	// Used as the default description meta property and webmanifest description
	description: profile.tagline || "",
	// HTML lang property, found in src/layouts/Base.astro L:18 & astro.config.ts L:48
	lang: String((siteOptions as { lang?: string }).lang ?? "zh-CN").replace("_", "-"),
	// Meta property, found in src/components/BaseHead.astro L:42
  ogLocale: String((siteOptions as { lang?: string }).lang ?? "en_GB").replace("zh_CN", "zh_CN").replace("en", "en_GB"),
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
// Colophon 学生自己排的菜单优先；没有就用主题默认的四个入口。
const defaultMenu: { path: string; title: string }[] = [
	{ path: "/", title: "Home" },
	{ path: "/about/", title: "About" },
	{ path: "/posts/", title: "Blog" },
	{ path: "/projects/", title: "作品" },
];

export const menuLinks: { path: string; title: string }[] = (() => {
	const raw = siteOptions.menu;
	if (!Array.isArray(raw) || raw.length === 0) return defaultMenu;
	const links = raw
		.filter((item) => item && typeof item.label === "string" && typeof item.href === "string" && item.label !== "")
		.map((item) => ({ path: item.href as string, title: item.label as string }));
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
