import profile from "./data/profile.json";
import siteOptions from "./data/site.json";
import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

/**
 * 这个文件不存"内容"，只做映射：
 * 站点与作者信息全部来自 src/data/profile.json（Colophon 内容契约）。
 */

export const siteConfig: SiteConfig = {
	title: profile.name || "我的网站",
	subtitle: profile.tagline || "",
	lang: (siteOptions.lang as SiteConfig["lang"] | undefined) ?? "zh_CN",
	themeColor: {
		hue: siteOptions.themeColorHue ?? 250,
		fixed: false,
	},
	banner: {
		enable: false,
		src: "assets/images/demo-banner.png",
		position: "center",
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
	favicon: [],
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

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		{
			name: PROJECTS_LABEL[(siteOptions.lang as string) ?? "zh_CN"] ?? "Projects",
			url: "/projects/",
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
	avatar: profile.avatar || "assets/images/demo-avatar.png",
	name: profile.name || "你的名字",
	bio: profile.bio || profile.tagline || "",
	links: (profile.social ?? []).map((link) => ({
		name: link.name,
		icon: iconFor(link.name),
		url: link.url,
	})),
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};
