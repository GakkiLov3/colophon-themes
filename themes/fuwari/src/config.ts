import profile from "./data/profile.json";
import siteOptions from "./data/site.json";
import { resolveBuildLang } from "./_colophon/i18n";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";
import type {
	ExpressiveCodeConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

/**
 * 这个文件不存"内容"，只做映射：
 * 站点与作者信息全部来自 src/data/profile.json（Colophon 内容契约）。
 */

const fallbackLang = (siteOptions.lang as string | undefined) ?? "zh_CN";

/**
 * 本次构建的站点语言：构建脚本按语言各跑一次 astro build，用 SITE_LANG 指定；
 * 客户端脚本从 <html data-colophon-build-lang> 读取同一构建语言，避免回退默认语言。
 */
const buildLang = resolveBuildLang(fallbackLang);

/** 站点声明能提供的全部语言，第一个是默认（无前缀）语言。 */
export const siteLanguages: string[] = (() => {
	const raw = process.env.SITE_LANGUAGES ?? "";
	const list = raw.split(",").map((item) => item.trim()).filter(Boolean);
	if (list.length === 0) return [fallbackLang];
	return list.includes(fallbackLang) ? [fallbackLang, ...list.filter((item) => item !== fallbackLang)] : [fallbackLang, ...list];
})();

export const siteDefaultLanguage: string = siteLanguages[0];

/** 站点级分享图（src/data/site.json#shareImage）：文章无封面时的回退，空值用主题默认 */
const rawShareImage = (siteOptions as { shareImage?: unknown }).shareImage;
export const siteShareImage: string =
	typeof rawShareImage === "string" && isSafeAssetUrl(rawShareImage) ? rawShareImage.trim() : "";

const rawOptions = siteOptions as Record<string, unknown>;
/** 站点身份（应用里「站点身份」那块写的值），没有就用主题默认 */
const rawIdentity = (rawOptions.identity ?? {}) as { logo?: string; favicon?: string; footer?: string };
export const siteIdentity: { logo: string; favicon: string; footer: string } = {
	logo: typeof rawIdentity.logo === "string" && isSafeAssetUrl(rawIdentity.logo) ? rawIdentity.logo.trim() : "",
	favicon: typeof rawIdentity.favicon === "string" && isSafeAssetUrl(rawIdentity.favicon) ? rawIdentity.favicon.trim() : "",
	footer: typeof rawIdentity.footer === "string" ? rawIdentity.footer : "",
};

/** 主题支持的功能开关，写在 src/data/site.json#features */
/** 访问统计：学生自己的 GoatCounter；我们只渲染脚本，不代持数据 */
const rawAnalytics = (rawOptions.analytics ?? {}) as { id?: unknown; showOnSite?: unknown };
export const siteAnalytics: { id: string; showOnSite: boolean } = {
	id: typeof rawAnalytics.id === "string" && /^[a-z0-9-]+$/i.test(rawAnalytics.id.trim()) ? rawAnalytics.id.trim() : "",
	showOnSite: rawAnalytics.showOnSite === true,
};

/** 站长验证码（Google / Bing 给的），写在 src/data/site.json#verification */
export const siteVerification = ((siteOptions as { verification?: { google?: string; bing?: string } }).verification ??
	{}) as { google?: string; bing?: string };

export const siteFeatures: { rss: boolean; katex: boolean; robots: boolean } = {
	rss: (siteOptions as { features?: { rss?: boolean } }).features?.rss !== false,
	katex: (siteOptions as { features?: { katex?: boolean } }).features?.katex !== false,
	robots: (siteOptions as { features?: { robots?: boolean } }).features?.robots !== false,
};

/** 学生自己排的菜单；为空就用主题默认的四个入口 */
const customMenu = (() => {
	const raw = rawOptions.menu;
	if (!Array.isArray(raw) || raw.length === 0) return null;
	const links = raw
		.filter(
			(item): item is { label: string; href: string } =>
				Boolean(item) &&
				typeof item.label === "string" &&
				typeof item.href === "string" &&
				item.label.trim() !== "" &&
				isSafeLink(item.href),
		)
		.map((item) => {
			const href = item.href.trim();
			return { name: item.label, url: href, external: /^(https?:\/\/|mailto:)/i.test(href) };
		});
	return links.length > 0 ? links : null;
})();

const isZhBuild = buildLang.toLowerCase().startsWith("zh");

/** 整站头图（主题选项 banner.src / banner.position）；空值或无安全地址时不启用，credit 不开放 */
const rawBanner = (rawOptions.banner ?? {}) as { src?: unknown; position?: unknown };
const bannerSrc = typeof rawBanner.src === "string" && isSafeAssetUrl(rawBanner.src) ? rawBanner.src.trim() : "";
const bannerPosition: "top" | "center" | "bottom" =
	rawBanner.position === "top" || rawBanner.position === "center" || rawBanner.position === "bottom"
		? rawBanner.position
		: "center";

export const siteConfig: SiteConfig = {
	title: profile.name || (isZhBuild ? "我的网站" : "My Site"),
	subtitle: profile.tagline || "",
	lang: (buildLang as SiteConfig["lang"]) ?? "zh_CN",
	themeColor: {
		hue:
		typeof siteOptions.themeColorHue === "number" &&
		Number.isFinite(siteOptions.themeColorHue) &&
		siteOptions.themeColorHue >= 0 &&
		siteOptions.themeColorHue <= 360
			? siteOptions.themeColorHue
			: 250,
		fixed: false,
	},
	banner: {
		enable: bannerSrc !== "",
		src: bannerSrc,
		position: bannerPosition,
		credit: {
			enable: false,
			text: "",
			url: "",
		},
	},
	toc: {
		enable: true,
		depth: 2,
	},
	favicon: siteIdentity.favicon ? [{ src: siteIdentity.favicon }] : [],
};

/**
 * 站点的"作品"导航项。这里不走 i18n：i18n 依赖 config，config 再依赖 i18n 会成环。
 * 只覆盖主题声明支持的四种语言，其余回退英文。
 */
const PROJECTS_LABEL: Record<string, string> = {
	zh_CN: "作品",
	zh_TW: "作品",
	en: "Projects",
	ko: "프로젝트",
	ja: "作品",
};

const POSTS_LABEL: Record<string, string> = {
	zh_CN: "文章",
	zh_TW: "文章",
	en: "Posts",
	ko: "게시물",
	ja: "記事",
};

const NOTES_LABEL: Record<string, string> = {
	zh_CN: "小笺",
	zh_TW: "小箋",
	en: "Notes",
	ko: "노트",
	ja: "メモ",
};

export const navBarConfig: NavBarConfig = {
	links:
		customMenu ??
		[
			{
				name: POSTS_LABEL[buildLang] ?? "Posts",
				url: "/",
				external: false,
			},
			{
				name: PROJECTS_LABEL[buildLang] ?? "Projects",
				url: "/projects/",
				external: false,
			},
			{
				name: NOTES_LABEL[buildLang] ?? "Notes",
				url: "/notes/",
				external: false,
			},
			LinkPreset.Archive,
			LinkPreset.About,
		],
};

const iconFor = (name: string): string => {
	const key = name.toLowerCase();
	if (key.includes("github")) return "fa6-brands:github";
	if (key.includes("twitter") || key === "x") return "fa6-brands:x-twitter";
	if (key.includes("mail") || key.includes("email")) return "fa6-solid:envelope";
	if (key.includes("bilibili")) return "fa6-brands:bilibili";
	if (key.includes("weibo")) return "fa6-brands:weibo";
	if (key.includes("instagram")) return "fa6-brands:instagram";
	if (key.includes("youtube")) return "fa6-brands:youtube";
	if (key.includes("linkedin")) return "fa6-brands:linkedin";
	if (key.includes("telegram")) return "fa6-brands:telegram";
	return "fa6-solid:link";
};

export const profileConfig: ProfileConfig = {
	avatar: profile.avatar || "",
	name: profile.name || (isZhBuild ? "你的名字" : "Author"),
	bio: profile.bio || profile.tagline || "",
	links: (profile.social ?? [])
		.filter((link) => link && typeof link.name === "string" && typeof link.url === "string" && isSafeLink(link.url))
		.map((link) => ({
			name: link.name,
			icon: iconFor(link.name),
			url: link.url.trim(),
		})),
};


export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};
