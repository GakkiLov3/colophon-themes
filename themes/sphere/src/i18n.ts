/**
 * 站点外壳文案（只翻译界面，不翻译文章）。
 * 语言取 src/data/site.json#lang。
 */
import siteOptions from "./data/site.json";

const raw = String((siteOptions as { lang?: string }).lang ?? "zh_CN").toLowerCase();
const zh = raw.startsWith("zh");

const dict = {
  home: ["首页", "Home"],
  work: ["作品", "Work"],
  blog: ["文章", "Blog"],
  projects: ["项目", "Projects"],
  readBlog: ["看看我的文章", "Read my blog"],
  viewWork: ["看看我的作品", "View my work"],
  backToTop: ["回到顶部", "Back to top"],
  systemsNormal: ["一切正常", "All systems normal"],
  terms: ["条款", "Terms"],
  privacy: ["隐私", "Privacy"],
} as const;

export type I18nKey = keyof typeof dict;

export function t(key: I18nKey): string {
  return dict[key][zh ? 0 : 1];
}
