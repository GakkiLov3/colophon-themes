/**
 * 站点外壳文案（只翻译界面，不翻译文章）。
 * 通用地板键在 _colophon/i18n.ts，这里只补 Sphere 自己的界面文案。
 */
import siteOptions from "./data/site.json"
import { createI18n, normalizeLangKey, resolveBuildLang } from "./_colophon/i18n"

const raw = resolveBuildLang(String((siteOptions as { lang?: string }).lang ?? "zh_CN"))

export const siteLanguage = raw
export const isZh = raw.toLowerCase().startsWith("zh")

/** 将 zh_CN / en / ko 等站点语言规整为 Intl 可用的 BCP 47 标签。 */
export function toIntlLocale(lang: string = siteLanguage): string {
  const key = normalizeLangKey(lang || "en")
  const [language = "en", region] = key.split("_")
  if (language === "zh") return `zh-${region ? region.toUpperCase() : "CN"}`
  if (region) return `${language}-${region.toUpperCase()}`
  if (language === "en") return "en-US"
  if (language === "ko") return "ko-KR"
  if (language === "ja") return "ja-JP"
  return language
}

/** 阅读时长文案；中文 / 韩文 / 日文 / 其余语言各自本地化。 */
export function formatReadingMinutes(minutes: number, lang: string = siteLanguage): string {
  const key = normalizeLangKey(lang)
  if (key.startsWith("zh")) return `约 ${minutes} 分钟阅读`
  if (key.startsWith("ko")) return `${minutes}분 읽기`
  if (key.startsWith("ja")) return `約 ${minutes} 分で読めます`
  return `${minutes} min read`
}

const dict = {
  home: ["首页", "Home"],
  work: ["经历", "Work"],
  workDesc: ["过往经历与实践", "Places I have worked."],
  blog: ["文章", "Posts"],
  posts: ["文章", "Posts"],
  postsDesc: ["最近写的文字与思考", "Writing on topics I am passionate about."],
  archive: ["归档", "Archive"],
  archiveDesc: ["按年份整理的全部文章", "All posts grouped by year."],
  tags: ["标签", "Tags"],
  tagsDesc: ["按标签浏览全部文章", "Browse all posts by tag."],
  projects: ["作品", "Projects"],
  projectsDesc: ["做过的作品与项目", "Recent projects I have worked on."],
  about: ["关于", "About"],
  aboutDesc: ["关于我与这个网站", "About me and this site."],
  search: ["搜索", "Search"],
  searchDesc: ["按关键词搜索全部文章与作品", "Search all posts and projects by keyword."],
  readBlog: ["阅读文章", "Read my posts"],
  viewWork: ["浏览作品", "View projects"],
  recentPosts: ["最新文章", "Recent posts"],
  allPosts: ["全部文章", "All posts"],
  viewAll: ["查看全部", "View all"],
  recentProjects: ["最新作品", "Recent projects"],
  allProjects: ["全部作品", "All projects"],
  aboutMe: ["关于我", "About"],
  readMore: ["了解更多", "Read more"],
  letsConnect: ["联系我", "Let's Connect"],
  connectDesc: ["可以通过以下方式找到我。", "Reach out to me via email or on social media."],
  noPosts: ["还没有文章。", "No posts yet."],
  noProjects: ["还没有作品。", "No projects yet."],
  noTags: ["还没有标签。", "No tags yet."],
  backToPosts: ["返回文章列表", "Back to posts"],
  backToProjects: ["返回作品列表", "Back to projects"],
  backToTags: ["返回全部标签", "Back to all tags"],
  seeDemo: ["查看项目", "See Demo"],
  seeRepo: ["查看源码", "See Repository"],
  prev: ["上一篇", "Prev"],
  next: ["下一篇", "Next"],
  prevPage: ["← 上一页", "← Previous"],
  nextPage: ["下一页 →", "Next →"],
  postLabel: ["文章", "post"],
  projectLabel: ["作品", "project"],
  searchPlaceholder: ["输入关键词搜索…", "What are you looking for…?"],
  searchProjectsPlaceholder: ["搜索作品…", "Search projects…"],
  searchPostsPlaceholder: ["搜索文章…", "Search posts…"],
  ascending: ["从新到旧", "Newest"],
  descending: ["从旧到新", "Oldest"],
  clearFilters: ["清除筛选", "Clear filters"],
  searchAria: ["搜索站内文章与作品", "Search posts and projects"],
  rssAria: ["RSS 订阅", "RSS feed"],
  toggleTheme: ["切换明暗主题", "Toggle light and dark theme"],
  toggleDrawer: ["打开或关闭导航菜单", "Toggle navigation menu"],
  backToTop: ["回到顶部", "Back to top"],
  systemsNormal: ["一切正常", "All systems normal"],
  terms: ["条款", "Terms"],
  privacy: ["隐私", "Privacy"],
  allRightsReserved: ["保留所有权利", "All rights reserved"],
  notFoundTitle: ["找不到这一页", "Page not found"],
  notFoundDesc: ["这个地址没有对应的页面", "The page you are looking for does not exist."],
  notFoundBody: ["这个地址没有对应的页面，可能已被移动或删除。", "The page you are looking for does not exist or may have been moved."],
  backToHome: ["返回首页", "Back to home"],
  redirecting: ["正在跳转到新地址…", "Redirecting to new location…"],
  noResults: ["没有找到相关结果。", "No results found."],
} as const

export type I18nKey = keyof typeof dict

const i18n = createI18n<keyof typeof dict>({ lang: raw, extra: dict })

export function t(key: I18nKey | string): string {
  return i18n.t(key as keyof typeof dict)
}

export function formatPostCount(count: number): string {
  return isZh ? `${count} 篇文章` : `${count} ${count === 1 ? "post" : "posts"}`
}

export function formatPageOf(current: number, total: number): string {
  return isZh ? `第 ${current} / ${total} 页` : `Page ${current} of ${total}`
}

export function formatPostsAbout(tag: string): string {
  return isZh ? `标签「${tag}」` : `Tag: #${tag}`
}

export function formatShowingCount(shown: number, total: number, kind: "posts" | "projects"): string {
  if (isZh) {
    const label = kind === "posts" ? "篇文章" : "个作品"
    return `显示 ${shown} / ${total} ${label}`
  }
  return `Showing ${shown} of ${total} ${kind}`
}

export function formatFoundResults(count: number, query: string): string {
  return isZh ? `找到 ${count} 条关于「${query}」的结果` : `Found ${count} results for '${query}'`
}
