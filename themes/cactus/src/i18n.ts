/**
 * 站点外壳文案（只翻译界面，不翻译文章内容）。
 * 通用地板键在 _colophon/i18n.ts，这里只补 Cactus 自己的界面文案。
 */

import { createI18n, resolveBuildLang } from "./_colophon/i18n";
import siteOptions from "./data/site.json";

const raw = resolveBuildLang(String((siteOptions as { lang?: string }).lang ?? "zh_CN"));

export const isZh = raw.toLowerCase().startsWith("zh");

const dict = {
	home: ["首页", "Home"],
	posts: ["文章", "Posts"],
	postsDesc: ["全部文章列表", "Read my collection of posts and the things that interest me"],
	archive: ["归档", "Archive"],
	archiveDesc: ["按年份整理的全部文章", "All posts grouped by year"],
	tags: ["标签", "Tags"],
	allTags: ["全部标签", "All Tags"],
	allTagsDesc: ["文章里用到的全部标签", "A list of all the topics I've written about in my posts"],
	projects: ["作品", "Projects"],
	projectsDesc: ["做过的作品与项目", "Projects and works"],
	about: ["关于", "About"],
	aboutDesc: ["关于我与这个网站", "About me and this site"],
	pinned: ["置顶", "Pinned Posts"],
	toc: ["目录", "Table of Contents"],
	backToTop: ["回到顶部", "Back to top"],
	darkTheme: ["深色主题", "Dark Theme"],
	openMenu: ["打开菜单", "Open main menu"],
	rss: ["RSS 订阅", "RSS feed"],
	findMeOn: ["在这些地方找到我", "Find me on"],
	viewTagged: ["查看这个标签下的全部文章", "View all posts with the tag"],
	postsIn: ["年份", "Posts in"],
	viewAll: ["查看全部", "View all"],
	blogTags: ["全部标签", "blog tags"],
	prevPage: ["← 上一页", "← Previous Page"],
	nextPage: ["下一页 →", "Next Page →"],
	previous: ["上一页", "Previous"],
	next: ["下一页", "Next"],
	page: ["第", "Page"],
	draft: ["（草稿）", "(Draft)"],
	updated: ["更新于", "Updated:"],
	noPosts: ["还没有文章。", "No posts yet."],
	noProjects: ["还没有作品。", "No projects yet."],
	noTags: ["还没有标签。", "No tags yet."],
	notFoundTitle: ["找不到这一页", "Page not found"],
	notFoundDesc: ["这个地址没有对应的页面", "The page you are looking for could not be found."],
	notFoundBody: [
		"这个地址没有对应的页面，可以用导航返回首页。",
		"Please use the navigation or return home to find your way back.",
	],
	backToHome: ["返回首页", "Back to home"],
	skipToContent: ["跳到正文", "Skip to content"],
	breadcrumbs: ["面包屑导航", "Breadcrumbs"],
	mainNav: ["主导航", "Main"],
	footerNav: ["页脚导航", "Footer"],
	webmentionsHeading: ["这篇文章的 Webmention", "Webmentions for this post"],
	webmentionsPowered: ["回应由", "Responses powered by"],
	webmentionsLikesOne: ["人喜欢这篇文章", "person liked this"],
	webmentionsLikesMany: ["人喜欢这篇文章", "people liked this"],
	webmentionsMentionsOne: ["条提及", "Mention"],
	webmentionsMentionsMany: ["条提及", "Mentions"],
	webmentionsSource: ["查看这条 Webmention 的来源", "Visit the source of this webmention"],
} as const;

export type I18nKey = keyof typeof dict;

const i18n = createI18n<keyof typeof dict>({ lang: raw, extra: dict });

export function t(key: I18nKey | string): string {
	return i18n.t(key as keyof typeof dict);
}

export function formatPostCount(count: number): string {
	return isZh ? `${count} 篇文章` : `${count} ${count === 1 ? "Post" : "Posts"}`;
}

export function formatPostsAbout(tag: string): string {
	return isZh ? `标签「${tag}」下的文章` : `Posts about ${tag}`;
}

export function formatReadingTime(rawText: string): string {
	if (!isZh) return rawText;
	const match = rawText.match(/(\d+)/);
	return match ? `约 ${match[1]} 分钟阅读` : rawText;
}
