# Colophon 主题契约（0.7.1 地板）

本文是主题作者的速查：必须满足什么、怎么自检。贡献流程与命令见 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md)，英文见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 换主题只换外观

**允许差异**：配色、字体、字号、间距、圆角、卡片形态、明暗细节、首页排布、搜索入口的位置、阅读时间 / 目录 / 置顶 / 上下篇 / 作品列表卡片形态与详情页题图、标题排版 / 小笺热力图配色细节。

**不允许差异**：内容路径、必需路由、设置项行为、头部标签、语言覆盖、多语言外壳与切换、逐条文章 / 作品 / 关于页译文选择与回退、通用 Markdown 渲染结果、作品详情页与正文 Markdown 渲染、Colophon 页脚署名、小笺热力图 / 点击跳转 / 聚合 / 排序与标记契约。

## 内容契约（不可变）

| 路径 | 要求 |
|---|---|
| `src/content/posts/*.md` | 扁平文件；`title`、`published`、`description`、`tags`、`cover`；接受空字符串、未加引号 `YYYY-MM-DD`、tags trim 去空 |
| `src/content/projects/*.md` | 扁平文件；`title`、`cover`、`link`、`description`、`order`；可选 `start` / `end`（`YYYY-MM`，`end: present`）、`tags`（可选）、`lang`、`translationOf`；不要求 `published` / `repoUrl`；正文为 Markdown（文字与多图可自由穿插，与文章能力对齐，必须在 `/projects/<slug>/` 详情页渲染） |
| `src/content/{posts,projects}/<slug>.<locale>.md` | 逐条译文：`translationOf: <slug>`、`lang: <locale>`、译文 `title` / `description` 与 Markdown 正文；共享字段（`published`、`tags`、`cover`、`link`、`order`、`start/end`、`draft` 等）始终以主条目为准；不单独生成路由或列表条目 |
| `src/content/notes/*.md` | 小笺：`date`（`YYYY-MM-DD`）+ 正文 Markdown；无标题 / 摘要 / 描述 / 封面 / `tags`（旧残留忽略）；排序 date 倒序、同日 slug 倒序 |
| `src/content/spec/about.md` + `about.<locale>.md` | 关于页正文；主文件允许空 frontmatter；英文等译文放同目录 `about.<locale>.md`（frontmatter `lang`、`translationOf: about`），主题按构建语言选择译文并回退主文件；主文件缺失回退 `profile.bio \|\| profile.tagline`，不报错 |
| `src/data/profile.json` | `name`、`tagline`、`avatar`、`bio`、`email`、`social[{name,url}]`；禁止写死上游姓名 |
| `src/data/site.json` | 站点设置与主题选项；主题自带默认值，读取嵌套键防缺省 |

扩展字段（如 `draft`、`pinned`）必须可选且有默认值；warning 级校验（如标题超长）不能拒绝构建。换主题 / 更新主题文件时只补缺省、保留用户已有值（含 `false` / `0` / `""` / 数组），保护 `site.json`、`spec/about.md` 与已发布小笺；存在未发布小笺草稿时先阻止并提示。

## 必需路由（12 条 + 404）

| 路由 | 要点 |
|---|---|
| `/` | `h1=1`；有空文章 / 空作品态；无上游样板文案 |
| `/posts/<slug>/` | 标题 `<h1>`；草稿不生成公开页 |
| `/projects/` | `h1=1`；按 `order` 升序 SSR 输出；有 `start`/`end` 显示本地化时段（`2024.09 — 至今` / `Sep 2024 — Present`）；卡片标题链接到 `/projects/<slug>/` |
| `/projects/<slug>/` | 作品详情页：`h1=1`，用共享 Markdown 渲染作品正文（文字、图片穿插、标题、列表、代码、Admonitions、GitHub 卡片、Spoiler、`::video`、KaTeX），展示题图 / 描述 / 本地化时段 / 安全外链（`target="_blank"` + `rel="noopener noreferrer"`）并返回列表；见下节 |
| `/about/` | `h1=1`；读 `spec/about.md` |
| `/archive/` | 纯归档：文章 + 作品双时间线：`data-timeline="posts"` / `"projects"`，锚点 `#posts` / `#projects`；不提供筛选器 / `?tag=` 筛选 / 清除 / 筛选空态；文章按 `published` 倒序；作品按 `start` 倒序、`end: present` 标至今 / Present、无日期作品按 `order` 末尾，项目标题链接到详情页 |
| `/tags/` | `h1=1`；只收文章标签；安全单段 slug（`A/B` 与 `A B` 规范化合并） |
| `/notes/` | 小笺热力图页，见下节；`h1=1` |
| `/404` | `dist/404.html`；`h1=1`；返回首页链接与完整 `<head>`；**不做语言重定向** |
| `/rss.xml` | 有效 XML；过滤草稿；链接带 `BASE_URL`；`features.rss === false` 时输出空条目并隐藏自动发现标签 |
| `/robots.txt` | 动态生成（`_shared/robots.ts`）；`features.robots === false` 时 `Disallow: /` |
| `/sitemap-index.xml` | 自动生成；过滤规则先剥 `BASE_PATH` 再锚定根路径；含小笺、无 `/notes/tag/` |

旧路径（如 `/blog/`）保留带 `BASE_URL` 的静态重定向页（`canonical` + `meta refresh` + `location.replace` + `noindex`），不进 sitemap。

## 作品详情：所有主题的地板能力

- 作品与文章的内容能力对齐：`src/content/projects/<slug>.md` 的 Markdown 正文必须被完整渲染，可包含多段文字、穿插多张图片、`##` 及以下标题（页面标题独占唯一 `h1`）、列表、引用、代码块、Admonitions、`::github{repo=...}`、Spoiler、`::video{src=...}` 与 KaTeX 公式；渲染统一走 `_shared/markdown.ts` + `.css`，图片带 `loading="lazy"` + `decoding="async"`，本地 `public/` 图片读取真实宽高。
- `.site.json#capabilities.provides` 必须含 `projects.detail`；`src/pages/projects/[...slug].astro` 必须存在并渲染正文。`/projects/` 列表卡片标题链接到详情页，详情页有返回 `/projects/` 的链接；`link` 外链继续保留为 `target="_blank" rel="noopener noreferrer"`。
- 详情页与列表页在所有声明语言、根路径 `/` 与子路径 `/demo/` 下都要输出完整页面外壳（canonical / hreflang / 语言切换器 / 单条 `WebSite` JSON-LD / `og:image` 优先作品 `cover` / 明暗 / `theme-color` / `data-colophon-credit`）；每页 `h1=1`。
- 题图可以像 Fuwari 作品页那样更突出、标题层级可以更轻，但这是呈现差异；**内容展示能力不允许缩水**。checker 会注入带图片、标题、公式、Admonition、Spoiler、代码与外链的作品 fixture，在根路径与子路径、默认语言与 `en` 壳中逐项验证。

## 逐条多语言：地板能力（0.5.5）

- 文章 / 作品主条目可用 `lang` 声明主语言；译文放同目录 `<slug>.<locale>.md`，frontmatter 必须含 `translationOf: <slug>`、`lang: <locale>`、译文 `title` / `description`，正文为译文 Markdown；现有主题 schema 必须接受可选 `lang` / `translationOf` 字段。
- 共享实现 `_shared/localized-content.ts`（同步为 `src/_colophon/localized-content.ts`）的 `localizeEntries(entries, buildLang)` 是唯一选择逻辑：译文条目不进入列表 / 归档 / 标签 / 搜索 / RSS / sitemap / 路由；每个逻辑条目只保留主条目的 `id` / `slug` 与顺序，当前构建语言有完全匹配的译文时切换 `data.title` / `data.description` / 正文 `render()`，共享字段仍取主条目；没有译文时回退主条目（即使 UI 外壳是英文，主语言内容仍原样显示）。所有 `getCollection("posts"|"projects")` 内容读取都应经它处理。
- 关于页同样支持逐语言译文：`src/content/spec/about.md` 为主语言正文，`src/content/spec/about.<locale>.md` 为译文；spec schema 接受可选 `lang` / `translationOf`，关于页通过 `findLocalizedEntry(await getCollection("spec"), "about", buildLang)` 选择当前语言并渲染（如 `about.en.md`），无对应译文时回退 `about.md`；译文不得写死正文或让关于页只显示主语言文字。
- 详情页标题与正文展示当前语言内容，`<html lang>` 保持 UI 外壳语言，正文主体用 `lang` 属性标注内容语言；封面、日期、标签、项目时段与安全外链来自主条目；共享 Markdown 管线（图片、Admonitions、Spoiler、代码复制、KaTeX、视频等）与主语言一致。
- checker 注入主语言 + `en` / `ko` 译文 fixture（文章与作品，故意带冲突的译文共享字段）、无译文回退 fixture 与 `about.en.md`，在默认语言 / `/en/` / `/ko/` 外壳、根路径与 `/demo/` 子路径检查译文 / 回退 / 共享字段覆盖 / 无重复归档 / RSS / 无译文路由、关于页英文译文、归档页无筛选器与作品卡片 CTA 移除。

## 页脚 Colophon 署名：地板能力

- 每个通过 Colophon 生成的站点，每一页（含 `/404`、小笺与作品详情）页脚都必须有 `data-colophon-credit` 容器，显示 `Powered by Colophon`，其中 `Colophon` 链接到 `https://colophonapp.pages.dev/`，带 `target="_blank"` 与 `rel="noopener noreferrer"`。
- 统一使用 `_shared/ColophonCredit.astro`（`pnpm sync:kit` 同步到各主题 `src/_colophon/`）；不要把上游的 `Powered by Astro & Fuwari` 等旧署名保留成第二条署名。品牌文字固定为英文 `Powered by Colophon`，样式可随主题调整，但标记与链接必须存在。
- checker 在所有页面检查（含 404、小笺空状态、作品详情与多语言壳）该署名及链接属性。

## 小笺：四主题地板（无标签）

- `.site.json`：`capabilities.provides` 含 `notes`、`content.notes` 必填（`"src/content/notes"`）、`routes` 含 `/notes/`、默认导航（含移动抽屉）含本地化小笺入口并高亮当前页；内容卡片 `data-content-card` 含 `data-count="notes"` 与带 base / 语言前缀的链接：文章 → 首页、作品 → `/projects/`、小笺 → `/notes/`（不再指向归档筛选锚点）。
- `/notes/` 在每种声明语言、根路径与子路径下都输出 SSG 页面：`h1=1`、完整 `<head>`、本地化空状态（无小笺或目录不存在也能构建，**不注入** starter 小笺）、GitHub / flomo 风格最近 365 天活动热力图（窗口末端 UTC 今天 +1 天）、月→日聚合时间线。
- 标记契约：容器 `data-notes-heatmap`；53 列 × 7 行、窗口内每天 `data-notes-heatmap-cell="YYYY-MM-DD"`；月份标签 `data-notes-heatmap-month="YYYY-MM"`；0–4 级图例；有内容的日期格是链接，带 `data-notes-day`、`data-note-count`、`data-note-level="1..4"`（0/1/2/3–4/≥5 条映射 0–4 级）、`href="#note-YYYY-MM-DD"`；时间线 `data-note-month-group="YYYY-MM"`、`data-note-day="YYYY-MM-DD"`、`data-note-slug`，当天分组 `id="note-YYYY-MM-DD"`，排序 date 倒序、同日 slug 倒序；小笺正文一级标题降为 `<h2>`。
- 配色套用主题主色 / accent（Sphere 保持单色）；无标签 UI、无 `/notes/tag/`；小笺**不进** `/archive/`、`/rss.xml`、`/tags/`、站内搜索（`/notes/` 不得输出搜索索引或主搜索结果，但必须提供可见搜索入口链接）。
- 矩阵 / 强度 / 排序 / 分组 / URL 唯一实现在 `_shared/notes.ts`，基础样式 `_shared/notes.css`；禁止主题各自复制一份逻辑。

## 站内搜索、分享与 GitHub 卡片：0.6.1 新地板

### 站内搜索（共享实现）

- 所有主题统一使用 `_shared/search.ts` + `search-client.ts` + `Search.astro`（同步到 `src/_colophon/`），不再依赖 Pagefind；主题可以决定搜索入口位置（导航内联、图标链接到 `/search/` 等），但每种声明语言的每个页面都必须有可见、可访问的搜索入口，并指向或渲染 `[data-colophon-search]`。
- 搜索索引由 `buildSearchRecords()` 生成并内嵌在 `script[data-colophon-search-index]`：**仅文章与作品**，按 `localizeEntries()` 选择当前语言译文并回退主语言；每条记录含 `kind/title/description/tags/body/url`，`url` 带 `BASE_URL` 与语言前缀；`stripMarkdown()` 去除 Markdown 语法但保留正文文字；单条正文最多 6000 字符；`safeSearchJson()` 转义 `<`、U+2028、U+2029。
- 必须排除：小笺、草稿、译文独立记录（`<slug>.<locale>`）、以免归档/列表/搜索出现重复条目；`/notes/` 页面不得输出搜索索引或 main 搜索结果，但必须有可见、可访问的搜索入口。
- 交互：输入即时筛选（标题 / 摘要 / 标签 / 正文，大小写不敏感），最多显示 12 条；清空按钮、Escape、点击外部关闭、`aria-expanded` 与结果状态 `aria-live`；无结果/加载/清除文案按构建语言本地化（zh_CN、en、zh_TW、ko、ja）。

### 分享 / 二维码 / 复制链接（共享实现）

- 文章详情与作品详情统一包含一个 `_shared/Share.astro`（`data-colophon-share`）；小笺没有单独页面，不要求分享组件；列表、归档、关于等页面不要求。
- `data-share-url` 与内嵌 `script[data-share-config]` 的 `url` 必须是当前语言页面的绝对 canonical URL（`new URL(Astro.url.pathname, Astro.site ?? Astro.url).href`），子路径 `/demo/` 与非默认语言壳均应保持正确前缀。
- 功能：复制链接（Clipboard API，失败回退 `textarea + execCommand`）并显示复制成功/失败状态；支持时显示原生 `navigator.share()`；本地生成二维码（vendored MIT `qrcode-generator@1.4.4`，动态加载 `_shared/qrcode.js`，输出可缩放 SVG），**禁止调用任何第三方二维码或图片服务**；面板支持 Escape / 点击外部关闭与焦点恢复。
- 标记契约：`[data-colophon-share]`、`[data-share-toggle]`、`[data-share-panel]`、`[data-share-url-input]`、`[data-share-copy]`、`[data-share-qr]`、`[data-share-status]`；文案本地化。

### GitHub 卡片构建期数据增强（best-effort 共享地板）

- 共享构建脚本在 `build-multilingual.mjs` 调用 `prepareGithubCards()`（`_shared/github-cards.mjs`）：扫描 `src/content/**/*.{md,mdx,markdown}` 中的 `::github{repo="owner/name"}`，最多 50 个仓库，按仓库抓取描述、stars、forks、语言、许可证与头像并写入 `node_modules/.cache/colophon-github-cards.json`；单次请求超时默认 2000ms（`COLOPHON_GITHUB_CARDS_TIMEOUT_MS`，限制 300–10000ms），整体等待预算默认 4000ms（`COLOPHON_GITHUB_CARDS_TOTAL_TIMEOUT_MS`，限制 300–15000ms），最多 4 个并发请求；使用匿名请求或可选 `GITHUB_TOKEN`（绝不要求用户配置 token）。
- **失败不阻断构建，等待有总时限**：抓取超时、限流、离线或解析失败时保留旧缓存，或用原卡片降级；最坏额外构建等待不超过整体预算（默认 4 秒）；构建结果通过环境变量 `COLOPHON_GITHUB_CARDS` 传入 `markdown.ts`（若外部已设置则尊重注入值，checker/确定性构建使用）。不得记录 token。
- 渲染：有构建期数据时输出静态 `.colophon-github-card`（`data-github-source="build"`，无 `cg-loading`，不发起运行时 API 请求）；无数据时输出 `data-github-source="runtime"` + `cg-loading`，保留浏览器端 `https://api.github.com/repos/<repo>` 补全与本地化 loading/failure/no-description 文案作为渐进增强。
- checker 用固定 `COLOPHON_GITHUB_CARDS` 数据验证静态分支（描述存在、无运行时请求、无 loading 文案）和未缓存仓库的运行时降级分支（`cg-loading` + 本地化文案 + 运行时 API 脚本）；不要求构建环境真实联网。

## 主题能力目录（0.6.12）

- **单一来源**：仓库根目录 [`capabilities.json`](./capabilities.json) 定义全部能力 key、中文 / 英文 `label`、中文 / 英文 `description` 与 `tier`（`floor` 地板 / `extra` 额外）。已排除项（评论、留言板、友链、动态、独立相册页、赞助、番剧影视追踪）不进入目录。
- **地板能力（11 项，所有主题与模板必须提供）**：`archive`、`tags`、`search`、`share`、`github.cards`、`notes`、`projects.detail`、`katex`、`pagination`、`jsonld`、`shareImage`。
- **额外能力（按定位可选）**：`themeColor`、`toc`、`readingTime`、`readingMode`、`wordCount`、`banner`。额外能力不做地板、不强制 checker，不按数量排序。
- **主题注册元数据**：`themes.json` 每个条目包含 `role` / `roleEn`（定位标签，如轻量经典 / 功能旗舰 / 极简 / 作品集）与 `capabilities`（与主题 `.site.json#capabilities.provides` 完全一致的 key 数组）。`scripts/check-theme.mjs` 校验 `provides` 只能引用目录中已登记的 key、所有 `floor` 能力必须齐全、`themes.json` 的 `role`/`roleEn`/`capabilities` 与 `.site.json` 同步。
- 新主题接入时：在 `.site.json` 声明 `capabilities.provides`；在 `themes.json` 补齐定位与能力；不得将额外能力声称为地板，也不得在主题功能清单中展示已排除模块。

## `.site.json` 与设置

必填：`id`（与 `themes.json` 一致）、`build`（`packageManager` / `node` / `command` / `output` / `rewriteBase`）、`content`（`posts` / `projects` / `profile` / `notes`）、`postFields`、`projectFields`、`languages`、`options`、`routes`（`{path,label,labelEn?}[]`，含 `/notes/`）、`capabilities`（`{catalog: 1, provides: string[]}`，必含 `notes`、`katex`、`projects.detail`、`search`、`share`、`github.cards`）。

- `packageManager: "pnpm"` 时 `package.json` 必须写 `"packageManager": "pnpm@<ver>"`；`astro.config.*` 必须读 `site: process.env.SITE_URL` 与 `base: process.env.BASE_PATH`。
- `options[]`：`key`、`label`、`labelEn?`、`type`（`number` / `boolean` / `string` / `select` / `image`）、`default`、可选 `min/max/step/choices/group/hint/requires`。`type: "image"` 渲染为路径 + 上传 + 清除；`select` 用 `choices: [{value,label,labelEn?}]`；工作台只显示 `group` 为 `look/content/features` 且所需能力已提供的项（未声明不显示，不是置灰）。
- 内置选项：`themeColorHue`（0–360）、`postsPerPage`、`features.rss`、`features.katex`、`banner.src` / `banner.position`（Fuwari、Firefly）。站点级设置：`lang`、`shareImage`、`identity.{logo,favicon,footer}`、`menu[{label,href}]`、`features.robots`、`analytics.{id,showOnSite}`、`verification.{google,bing}`。
- **能力必须对应可见效果**：不能只把变量接到 `accent-color` / `:focus-visible` / `::selection`。`themeColor` 仅当主色明显随 `themeColorHue` 变化时声明；黑白极简主题（Sphere）不得声明 `themeColorHue` / `themeColor`。checker 校验 `themeColor` 主题的构建 CSS 把色相变量用于可见主色；`projects.detail`、逐条多语言（含关于页）、作品卡片交互、纯归档与 Colophon 署名均为地板要求。
- 额外能力与地板能力以 `capabilities.json` 为唯一来源：地板 11 项 + 额外 6 项（`themeColor`、`toc`、`readingTime`、`readingMode`、`wordCount`、`banner`）；旧文档中的 `musicPlayer` / `projects.filter` 等已排除项不再属于能力目录。**明确不做**：评论、留言板、友链、动态 / 说说（并入小笺）、独立相册、赞助、追番 / 影视 / 书单追踪；新主题不得保留这些路由、依赖或外部请求。

## 头部、安全、多语言与图片

- 每页（含 `/404`，不含旧路径跳转页）输出：绝对 `canonical`；单条 JSON-LD（文章 `BlogPosting`，其余 `WebSite`，转义 `< > & \u2028 \u2029`）；`og:type/title/description/url/site_name/locale/image` 与 `twitter:card/title/description/image`（分享图优先级：文章 `cover` → `site.json#shareImage` → 主题默认分享图，按 `BASE_URL` 拼绝对地址）；分页 `rel="prev/next"`；`theme-color`；站长验证码。
- URL 白名单：导航 / 联系（`social`、`project.link`、`menu[].href`）允许 `/`、`http(s)`、`mailto:`；资源 / 图片（logo、favicon、`cover`、avatar）只允许 `/`、`http(s)`；均拒绝 `javascript:`、`data:`、`//`、反斜杠；所有 `target="_blank"` 带 `rel="noopener noreferrer"`。
- i18n 至少完整覆盖 `zh_CN` 与 `en`（导航、列表、分页、归档、标签、搜索、关于回退、页脚、日期、空状态、404、aria-label）；另含 iframe `title`、GFM 任务复选框 `aria-label`。
- **多语言外壳**：`.site.json#languages` 每种语言都构建；默认在 `/`、其余在 `/<code>/`；默认语言页首屏前按 `localStorage["colophon-lang"]` → `navigator.languages` → 主语言 → 默认语言选择；非默认页不跳转；页脚切换器列出全部语言并写 `colophon-lang`；每页输出全部 `hreflang`；切换语言不重复拼 base；404 不做语言重定向；`<html lang>` 下划线转 `-`；`og:locale` 的 `en` 映为 `en_US`；只给用户根相对内容链接补前缀。
- 图片：非首屏正文 / 头像 / 封面 `loading="lazy"` + `decoding="async"`；本地 `public/` 图片构建时读真实宽高（处理中文 / 空格、`realpath` 校验不越界），远程或读不到不得伪造；禁止构建期改写 Markdown 图片 `src` 或转 WebP。
- 通用 Markdown：所有主题用 `_shared/markdown.ts` + `.css` 渲染 Admonitions（`:::note/tip/important/warning/caution` 与 `> [!NOTE]`）、`::github{repo="..."}`、`:spoiler[...]`、`::video{src="..."}`（YouTube / Bilibili 16:9 懒加载，无法识别降级链接；原始 iframe 兼容）；代码块高亮 + 共享复制按钮；KaTeX 受 `features.katex` 控制；社交用 `_shared/social.ts`（微信为图标 + 纯文本，不生成 `<a>`；未知平台通用图标）；内容入口与 SSR 计数（`data-count="posts|projects|notes"`）见上。

## 共享实现 `_shared/`

唯一来源；`pnpm sync:kit` 逐字节同步到各主题 `src/_colophon/`，CI 用 `pnpm sync:kit:check` 断言零漂移。

| 文件 | 职责 |
|---|---|
| `head.ts` + `Head.astro` | canonical / OG / JSON-LD / 分享图优先级 / 分页 rel / theme-color / 验证码 / hreflang / 首屏语言跳转 |
| `i18n.ts` | `CORE_DICT`、`createI18n()`、本地化项目时段 / 视频标题 / 任务标签 |
| `robots.ts` / `analytics.astro` | robots 策略与 GoatCounter 脚本 |
| `social.ts` + `SocialLinks.astro` | 平台识别、内联 SVG、微信纯文本 |
| `multilingual.ts` + `LanguageSwitcher.astro`、`build-multilingual.mjs` | 语言路径、切换器、多语言构建、base 幂等、`_astro` 去重与 runtime helper base 修正 |
| `markdown.ts` + `markdown.css` + `CodeCopy.astro` | 通用 Markdown 扩展与样式、本地化复制按钮 |
| `images.ts` | Markdown 图片尺寸与 lazy（rehype / Satteri） |
| `notes.ts` + `notes.css` + `notes-scroll.ts` | 小笺数据、热力图 / 时间线标记、初始滚动对齐最近日期 |
| `localized-content.ts` | 逐条译文分组、按构建语言选择译文与回退、共享字段以主条目为准 |
| `ColophonCredit.astro` | 每页页脚 `Powered by Colophon` 署名与链接 |
| `katex.ts` | KaTeX / Fontsource 只打包 woff2 |
| `search.ts` + `search-client.ts` + `Search.astro` | 统一站内搜索索引（文章 + 作品）、客户端筛选与无障碍交互、本地化文案 |
| `share.ts` + `share-client.ts` + `Share.astro` + `qrcode.js` + `qrcode.d.ts` | 文章 / 作品详情分享：复制链接、原生分享、本地二维码（vendored qrcode-generator） |
| `github-cards.mjs` + `markdown.ts` GitHub 卡片分支 | 构建期 best-effort 数据增强（缓存、超时、失败降级）+ 运行时回退 |

## 许可与上游声明（MIT）

- 每套非模板主题的根目录必须同时包含：
  - `LICENSE`：Colophon 适配主题的 MIT 许可（`Copyright (c) 2026 Colophon contributors` + 完整 MIT 文本）；`themes/template` 同样需要。
  - `LICENSE.upstream`：首行 `Upstream theme: https://github.com/<owner>/<repo>`，其后原样保留上游版权声明与完整 MIT 许可全文。
- 主题会被复制进每个用户站点仓库，因此不能只把上游声明留在主题源仓库的根目录。Colophon 建站与换主题 / 更新主题文件时会生成并随仓库维护根 `THIRD_PARTY_NOTICES.md`（包含 Colophon 适配主题许可 + 当前主题的上游声明），切换主题时替换为新主题声明；不覆盖用户根 `README` / `LICENSE`。
- `check:theme` 校验每套非模板主题的 `LICENSE` / `LICENSE.upstream` 存在、版权行与 MIT 全文完整；新增或改造主题不得删除上游声明。

## 检查器与接入新主题

```bash
cd colophon-themes
pnpm sync:kit
pnpm sync:kit:check
pnpm check:theme all        # 或 fuwari / cactus / sphere / template
```

`check:theme` 在临时副本中分别以根路径 `/` 与子路径 `/demo/` 构建每套主题的所有声明语言，覆盖：`.site.json` 与能力 / 选项一致（含 `projects.detail`、`search`、`share`、`github.cards`）；主题 `LICENSE` 与非模板主题 `LICENSE.upstream`（上游 URL、版权行与完整 MIT 文本）；必需页面文件（含 `src/pages/projects/[...slug].astro`）；`src/_colophon` 字节一致；`zh_CN` / `en` i18n；about 回退；注入主语言 / 译文文章与作品 fixture、`about.en.md`、标签 / 图片 / 小笺后检查 head、单 `<h1>`、`</html>` 收尾、归档双时间线与排序、分页 `rel=prev/next`、分享图、banner、通用 Markdown / KaTeX / 代码复制、社交、作品列表到详情链接 / 详情正文渲染 / 正文图片无重复 base 且懒加载 / 外链与返回列表、每页 `Powered by Colophon` 署名与链接属性、小笺 365 格热力图与点击跳转 / 时间线排序 / 空状态 / 无标签 / 搜索隔离、每语言搜索入口 / 索引内容与回退 / 无译文重复或小笺泄漏 / 本地化标签、文章与作品详情 `data-colophon-share` / canonical URL / 复制与二维码标记和样式、GitHub 卡片静态构建分支与运行时降级分支、sitemap / RSS 排除小笺、移动端初始滚动与共享资源无重复 / 无 woff/ttf；`finally` 恢复现场。最小合规模板是 `themes/template`（独立模板仓 `colophon-theme-template`，**不要**登记进用户可选 `themes.json`）。

新增主题步骤：

1. 复制 `themes/template` 为 `themes/<id>/`（或在 GitHub 用 `colophon-theme-template` 仓库），修改 `.site.json#id/name/demo` 与视觉，保留内容契约与 `src/_colophon/`；新增 `LICENSE.upstream`（上游 URL、版权声明与 MIT 全文），并保留 `LICENSE`。
2. 补齐 starter 内容：`posts/hello-world.md`、`projects/sample-project.md`、`notes/*.md`、`spec/about.md`、`data/profile.json`、`data/site.json`；运行 `pnpm sync:kit && pnpm check:theme <id>` 与 `astro check`。
3. 在 `themes.json` 加一行（`id/name/description/descriptionEn/demo/dir/thumb`）并推送 `main`。
4. 在 `https://colophonapp.pages.dev/app/` 用该主题新建测试站并发布一次，逐条 `curl` 验收 `/`、`/posts/hello-world/`、`/about/`、`/archive/`、`/tags/`、`/projects/`、`/projects/sample-project/`、`/notes/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`、`og:image` 与页脚 `Powered by Colophon` 署名。
