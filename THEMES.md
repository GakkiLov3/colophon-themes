# Colophon 主题契约（0.4 地板，当前适用于 Colophon 0.5.3）

本文件是主题作者的最短路径：**能做什么、必须做什么、怎么自检**。
完整字段说明见 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md) / [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 两层边界

### 地板（应用无条件依赖，所有主题必须提供）

- 内容路径：`src/content/posts/*.md`、`src/content/projects/*.md`（可选 `start` / `end`：`YYYY-MM`，`end: present` 表示至今）、`src/content/notes/*.md`（小笺：`date: YYYY-MM-DD`、正文 Markdown；无标题 / 摘要 / 封面 / 标签）、`src/content/spec/about.md`、`src/data/profile.json`、`src/data/site.json`；`.site.json#projectFields` 含 `start`、`end`，老作品无日期仍可构建；`content.notes: "src/content/notes"` 必填
- 路由（11 条）：`/`、`/posts/<slug>/`、`/projects/`、`/about/`、`/archive/`、`/tags/`、`/notes/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`
- `/projects/` 仍按 `order` 升序 SSR 输出并显示本地化作品的时段（如有）
- `/archive/` 同时输出**文章**与**作品**两类时间线（`data-timeline="posts"` / `"projects"`，锚点 `#posts` / `#projects`）：文章按 `published` 倒序；作品按 `start` 倒序，`end: present` 本地化「至今 / 迄今 / Present」，带时段项目显示中文 `2024.09 — 至今` / `2024.09 — 2025.06` 或英文 `Sep 2024 — Present` / `Sep 2024 — Jun 2025`；无 `start` 的作品按 `order` 升序排在末尾；作品项带 `data-project-period` / `data-project-order`
- 内容入口：Fuwari 侧栏在 Categories 原位置提供「内容 / Content」卡片（SSR 文章 / 作品 / 小笺计数，链到 `/archive/#posts`、`/archive/#projects` 与 `/notes/`）；Cactus / Sphere（以及 template）提供等价可见入口与 SSR 计数；Tags 卡片保持独立。计数与链接随 `BASE_PATH` 和语言前缀正确生成，标记 `data-content-card` / `data-count="posts|projects|notes"` / `data-content-link`
- 小笺（0.4 起地板要求，无标签）：`capabilities.provides` 含 `notes`（小笺仍是能力 id）；`content.notes` 必填；`routes` 含 `/notes/`，不生成 `/notes/tag/` 页面；默认导航（含移动抽屉）有本地化「小笺」入口并高亮当前页；`/notes/` 在每种声明语言、根路径与子路径下都有产物：`h1=1`、完整 `<head>`（`WebSite` JSON-LD / canonical / OG / hreflang）、本地化空状态（无小笺或目录不存在也能构建，不注入 starter 小笺）、**GitHub / flomo 风格最近 365 天活动热力图**（53 列 × 7 行，窗口内每天一格 `data-notes-heatmap-cell="YYYY-MM-DD"`；窗口末端固定为 UTC 今天 + 1 天，确保 GitHub Actions UTC 构建时东八区等时区的本地今天不会落入未来而被截掉；容器 `data-notes-heatmap`；月份标签 `data-notes-heatmap-month="YYYY-MM"` 本地化短月份；有内容的日期格是链接，带 `data-notes-day="YYYY-MM-DD"`、`data-note-count`、`data-note-level="1..4"`（0/1/2/3–4/≥5 条映射 0–4 级），`href="#note-YYYY-MM-DD"` 点击跳到当天条目；第 0–4 级图例；套用主题主色 / accent 与明暗配色，Sphere 保持单色）、按「月 → 日」SSR 聚合时间线（`data-note-month-group="YYYY-MM"`、`data-note-day="YYYY-MM-DD"`、`data-note-slug`，当天分组 `id="note-YYYY-MM-DD"`），排序 `date` 倒序、同日 slug 倒序；小笺正文中的一级 Markdown 标题自动降级为 `<h2>`（保持每页唯一 `<h1>`）；小笺**不进** `/archive/`、`/rss.xml`、`/tags/`、站内搜索（Pagefind 主题的小笺容器需 `data-pagefind-ignore` 且不得带 `data-pagefind-body`）；frontmatter 不支持 `tags`（旧文件残留字段自然忽略）。分组 / 排序 / 热力图 / URL 逻辑统一用 `_shared/notes.ts`，基础标记样式用 `_shared/notes.css`，视觉细节可按主题设计语言自由发挥，但热力图与点击跳转是所有主题的地板功能。
- 头部：绝对 `canonical`、单条 JSON-LD（文章页 `BlogPosting`，其余全部 `WebSite`）、OG / Twitter、`og:image`（优先级：文章 `cover` → `site.json#shareImage` → 主题默认分享图；非文章页用站点分享图或主题默认；URL 按 `BASE_URL` 拼绝对地址）、`theme-color`、站长验证码
- 分页列表页输出 `rel="prev"` / `rel="next"`（仅在有上一页 / 下一页时，经共享 `Head` 生成绝对地址，带 `BASE_PATH` 与语言前缀）
- 多语言外壳：`.site.json#languages` 的每种语言都构建；默认语言在 `/`，其它在 `/<code>/`；首屏按浏览器语言跳转（默认语言页）、页脚切换器、`hreflang`、**404 不重定向**
- 通用 Markdown：Admonitions（`:::note` 等 + `> [!NOTE]`）、GitHub 卡片 `::github{repo="..."}`、Spoiler `:spoiler[...]`、`::video{src="..."}`（YouTube / Bilibili 响应式 16:9、`loading="lazy"`，无法识别降级为链接卡片；原始 `<iframe>` 继续兼容）
- KaTeX（地板要求）：受 `features.katex` 控制；所有主题必须在 `.site.json#capabilities.provides` 声明 `katex`、在 `options` 声明 `features.katex`（`boolean`、`default: true`、`requires: "katex"`），`src/data/site.json#features.katex` 默认 truthy；构建必须输出 `.katex` 标记并引入 KaTeX 样式（checker 始终校验，不会跳过）
- 代码高亮与复制按钮：代码块必须高亮；共享 `_shared/CodeCopy.astro` 提供本地化复制按钮（`复制代码` / `Copy code`，无框架依赖）
- 社交链接：`profile.social` 非空时在首页 / 关于 / 页脚至少一处可见；共享 SVG 图标；微信 = 图标 + 微信号纯文本（不生成 `<a>`）；未知平台用通用链接图标
- 图片：正文图片 `loading="lazy"` + `decoding="async"`，本地 `public/` 图片补真实宽高，不改写 `src`
- 站点级设置：`lang`、`shareImage`（支持 `/...`、`http://`、`https://`，拒绝 `//`、`javascript:`、`data:`、`mailto:`）、`analytics.id`、`identity`、`menu`、`verification`、`features.robots`
- `zh_CN` 与 `en` 界面文案完整；共享实现来自 `src/_colophon/`（与仓库 `_shared/` 逐字节一致）

### 天花板（平台允许但不要求，必须通过 `capabilities` 声明）

`search`、`archive`、`tags`、`pagination`、`toc`、`readingTime`、`projects.detail`、`comments`、`jsonld`、`shareImage`、`themeColor`、`banner`

> `katex` 属于能力目录，但自 0.3.7 起是地板要求：所有 bundled 主题都必须在 `capabilities.provides` 声明 `katex`，并声明 `features.katex` 选项（默认 `true`、`requires: "katex"`）。`banner` 目前由 Fuwari 提供：`banner.src`（`type: "image"`，默认 `""`）与 `banner.position`（`type: "select"`，默认 `"center"`，choices 为 `top` / `center` / `bottom`）；`banner.src` 为空或不是安全资源地址（仅允许 `/...` 与 `http(s)://`，拒绝 `//`、`javascript:` 等）时不启用头图，空值恢复无头图布局。署名（credit）暂不开放为选项。未声明 `banner` 选项的主题不显示，换主题时应用保留隐藏值。

`.site.json`：

```jsonc
"capabilities": {
  "catalog": 1,
  "provides": ["archive", "tags", "search", "pagination", "jsonld", "shareImage"]
}
```

选项通过 `requires` 声明依赖能力：

```jsonc
{ "key": "postsPerPage", "label": "每页文章数", "type": "number", "default": 8, "requires": "pagination" }
{ "key": "banner.src", "label": "头图", "labelEn": "Banner", "type": "image", "default": "", "group": "look", "requires": "banner" }
```

`options[].type` 支持 `number` / `string` / `boolean` / `select` / `image`。`type: "image"` 由工作台渲染为图片路径输入 + 上传 + 清除（`default` 必须是字符串）；`select` 使用 `choices: [{ value, label, labelEn? }]`，默认值必须落在 choices 内。

主题未声明提供的能力，应用**不显示**对应选项（不是置灰）。新能力进入目录时 `catalog` 版本 +1，老主题无需改动。

**能力 = 可见效果（强制）**：`provides` / `requires` 只声明用户在成品站上能明确看到变化的能力，不能只因为主题读了字段或把变量接到 `accent-color` / `:focus-visible` / `::selection` 等几乎不可见的属性就声明。`themeColor` 仅当主色（链接 / 按钮 / 强调 / 主视觉）随 `themeColorHue` 明显变化时声明；黑白极简主题（如 Sphere）不声明 `themeColorHue` / `themeColor`，应用自动隐藏该项。`check-theme` 会拒绝缺少 `themeColorHue` 选项的 `themeColor` 能力、拒绝没有 `themeColor` 能力的 `themeColorHue` 选项，并校验 `themeColor` 主题的构建 CSS 把色相变量用于可见主色。

**Colophon Starter（`themes/template`）是开发模板与 CI/检查器样例，不在面向用户的 `themes.json` 列表里**；不要把它当作可选主题登记到应用；`pnpm check:theme template` 与独立模板仓 `colophon-theme-template` 继续保留。

## 允许的差异

配色、字体、字号、间距、圆角、卡片形态、明暗细节、首页排布、搜索交互形态、阅读时间 / 目录 / 置顶 / 上下篇 / 评论位。
**不允许差异**：路径、必需路由、设置项行为、头部标签、语言覆盖、多语言外壳构建与切换、通用 Markdown 的渲染结果。

## 共享实现

仓库根 `_shared/` 是唯一来源：

| 文件 | 职责 |
|---|---|
| `head.ts` + `Head.astro` | canonical / OG / JSON-LD / 分享图优先级（封面 → `siteShareImage` → 主题默认）/ `prevUrl`/`nextUrl` 的 `rel="prev"`/`rel="next"` / theme-color / 验证码 / hreflang / 首屏语言跳转 |
| `i18n.ts` | `CORE_DICT` 字典骨架 + `createI18n()` + `formatProjectPeriod(start, end, lang)`（中文 `YYYY.MM — 至今/迄今`、非中文 `Mon YYYY — Present`）；主题只补自己的键 |
| `robots.ts` | robots 策略与响应（读 `features.robots`） |
| `analytics.astro` | GoatCounter 脚本与阅读数 |
| `social.ts` + `SocialLinks.astro` | 社交平台识别、统一内联 SVG、微信纯文本 |
| `multilingual.ts` + `LanguageSwitcher.astro` | `languagePath`、语言列表、页脚切换器 |
| `markdown.ts` + `markdown.css` | Admonitions / GitHub 卡片 / Spoiler / `::video` 插件与样式，以及共享复制按钮样式（支持 remark 与 Satteri） |
| `CodeCopy.astro` | 隐藏本地化标记 + 无框架复制按钮脚本（给没有复制按钮的 `<pre>` 补充按钮，点击委托复制；`copyCode` / `copied` 文案在 `i18n.ts`） |
| `images.ts` | Markdown 图片尺寸 + lazy（rehype 与 Satteri 两种形态） |
| `notes.ts` | 小笺视图唯一数据实现：日期归一化、排序（date 倒序 / 同日 slug 倒序）、按年 / 月 / 日分组、最近 365 天 53 周热力图矩阵与强度分级、本地化月份 / 日期标签、站内 URL 生成（带 base / 语言前缀）；无标签逻辑 |
| `notes.css` | 小笺热力图（53×7 网格、月份 / 星期标签、0–4 级色块、焦点 / 悬停、跳转目标高亮）与时间线基础结构样式（`data-*` 标记约定，主题通过 `--notes-accent` 等变量套用主色与设计语言） |
| `build-multilingual.mjs` | 多语言构建脚本（根路径与子路径、base 幂等、pagefind 可选） |

新增 / 修改共享实现后运行 `pnpm sync:kit`，它会把 `_shared/*` 逐字节同步到每套主题的 `src/_colophon/`。CI 用 `pnpm sync:kit:check` 断言零漂移。

## 检查器

```bash
pnpm sync:kit
pnpm check:theme fuwari
pnpm check:theme cactus
pnpm check:theme sphere
pnpm check:theme template
# 或一次全部
pnpm check:theme all
```

检查器会：

1. 校验 `.site.json` 字段、`routes` / `languages` / `options` / `capabilities` 一致
2. 校验必需页面文件存在（缺 `/archive/` 直接报错并指出文件）
3. 校验 `src/_colophon` 与 `_shared` 逐字节一致
4. 校验 `zh_CN`、`en` i18n 键覆盖
5. 校验关于页读取 `src/content/spec/about.md`
6. 注入 2 篇额外 fixture 文章（加 starter 共 3 篇，用于触发 `postsPerPage: 1` 分页）、2 个 fixture 作品（加 starter 共 3 个，含 `start`/`end: present` 与结束月份）、fixture 标签 `check`（两篇 fixture 文章共用）、临时有效 PNG 分享图/头图后，分别在根路径 `/` 与子路径 `/demo/` 构建，检查 head（canonical / 单条 JSON-LD 且文章 `BlogPosting`、其余 `WebSite` / `og:image` / theme-color / `h1=1` / `</html>` 收尾）
7. 校验每种声明语言都有产物、页脚切换链接不重复 base、404 无语言重定向；每种语言的归档作品时段按语言本地化（zh_CN 至今、zh_TW 迄今、en/ko Present 等）
8. 校验通用 Markdown 扩展与共享样式（含 YouTube / Bilibili 懒加载 iframe、无法识别降级、原始 `<iframe>`）、必查的 KaTeX `.katex` 标记与 KaTeX 样式（静态强制 `features.katex` 能力/选项/默认值，构建断言不再跳过）、代码高亮与共享复制按钮标记/脚本/样式
9. 校验归档作品时间线排序（`start` 倒序、无日期按 `order` 在末尾）、`/projects/` 仍按 `order` 升序；校验首页 / 归档 SSR 内容卡片计数与 `BASE_PATH`/语言前缀链接，Fuwari 的 Tags 卡片保持独立
10. 临时设置 `site.json#shareImage` 为生成的 `/zz-colophon-share.png`，断言无封面文章与首页 `og:image` 在根路径、子路径与 `/en/` 外壳均指向该分享图的绝对地址（带 base/语言前缀）
11. 临时设置 `postsPerPage: 1`，沿默认与 `/en/` 列表页分页链校验：第 1 页无 `prev` 且有 `next`；第 2 页 `prev` 指回第 1 页 canonical、`next` 指向真实存在的第 3 页；最后一页无 `next` 且页数正确；href 为带 `BASE_PATH` 与语言前缀且不重复的绝对地址。对带分页标签路由（如 Cactus `tags/[tag]/[...page].astro`）同样校验 `/tags/check/` 与 `/tags/check/2/` 的 `rel=prev/next`
12. 若主题声明 `banner.src` 选项，临时生成有效 PNG 并设置 `banner.src` + `banner.position=top`（不会因找不到位图而静默跳过；生成失败则明确报错），断言根路径与子路径构建都输出带 `BASE_PATH` 的 banner `<img>` 与 `object-position`
13. 校验微信 / Steam / 未知平台社交链接；所有临时 fixture、`site.json`、`profile.json`、生成 PNG 与文章/作品/小笺文件在 `finally` 中恢复或删除，不会污染主题源码
14. 小笺检查（0.4 起对**所有**主题无条件执行，template 同样）：`.site.json` 声明 `content.notes` / `capabilities.provides` 含 `notes` / `routes` 含 `/notes/`、页面文件存在，且不存在 `src/pages/notes/tag/`；注入跨月、同日两条的 fixture 小笺后，在根路径与 `/demo/` 每种声明语言构建并断言 `/notes/` 存在且 `h1=1`、`</html>` 收尾、完整 head；热力图容器 `data-notes-heatmap`、恰好 365 个不重复的窗口内日期格、本地化月份标签（`data-notes-heatmap-month` 文案为该语言短月份）、0–4 级图例五格、有内容的日期格条数 / 强度等级 / `href="#note-YYYY-MM-DD"` 且对应时间线存在 `id="note-YYYY-MM-DD"` 跳转目标；月 / 日时间线聚合、同月同日 slug 倒序、跨月倒序、Markdown 扩展与 KaTeX 渲染、导航「小笺」链接（带 base / 语言前缀、当前页 `aria-current`）、内容卡片 `data-count="notes"` 与链接；小笺页 `hreflang` / 语言切换器、全部声明语言的内容卡片计数 / 链接、小笺 `#` 标题降级为 `h2`、无 `data-note-tag` / `notes-tag-link` / `notes/tag/` 产物与链接、搜索隔离（Pagefind `data-pagefind-ignore` 与全产物防泄漏扫描）；小笺不进入 `/archive/`、`/rss.xml`、`/tags/`、sitemap 无 `notes/tag/`；临时移走全部小笺验证空状态（无目录不报错、无 starter 注入、无空热力图），`finally` 恢复

## 从零开始新主题

1. 复制 `themes/template`（或在 GitHub 用 `colophon-theme-template` 仓库）到 `themes/<id>/`
2. 修改 `.site.json#id/name/demo` 与视觉，保留内容契约与 `src/_colophon`
3. 运行 `pnpm sync:kit && pnpm check:theme <id>`
4. 在 `themes.json` 加一行（`id` / `name` / `description` / `demo` / `dir` / `thumb`），推送 `main`
5. 在应用里新建站点 → 发布 → 按验收清单逐条 `curl` 与浏览器验证
