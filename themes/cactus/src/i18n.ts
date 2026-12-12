/**
 * 站点外壳文案。只翻译"界面"，不翻译文章内容。
 * 语言取 src/data/site.json#lang（Colophon 的站点语言）。
 */
import siteOptions from "./data/site.json";

const raw = String((siteOptions as { lang?: string }).lang ?? "zh_CN").toLowerCase();
const zh = raw.startsWith("zh");

const dict = {
  posts: ["文章", "Posts"],
  tags: ["标签", "Tags"],
  pinned: ["置顶", "Pinned Posts"],
  toc: ["目录", "Table of Contents"],
  backToTop: ["回到顶部", "Back to top"],
  darkTheme: ["深色主题", "Dark Theme"],
  openMenu: ["打开菜单", "Open main menu"],
  rss: ["RSS 订阅", "RSS feed"],
  findMeOn: ["在这些地方找到我", "Find me on"],
  viewTagged: ["查看这个标签下的全部文章", "View all posts with the tag"],
  postsIn: ["文章归档", "Posts in"],
  home: ["首页", "Home"],
  about: ["关于", "About"],
  projects: ["作品", "Projects"],
  page: ["第", "Page"],
} as const;

export type I18nKey = keyof typeof dict;

export function t(key: I18nKey): string {
  return dict[key][zh ? 0 : 1];
}
