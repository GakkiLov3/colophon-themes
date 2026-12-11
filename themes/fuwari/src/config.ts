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
	lang: "zh_CN",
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

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		{
			name: "作品",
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
