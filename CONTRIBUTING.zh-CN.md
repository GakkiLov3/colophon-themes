[English](./CONTRIBUTING.md) | 中文

# 贡献指南与主题契约

欢迎向 `colophon-themes` 提交新主题或修复现有主题。

Colophon 的核心承诺是：**换主题只换外观，不换内容、不丢外链、不丢设置。**
每套合入本仓库的主题都必须满足本文档中的统一契约，确保任意用户站点在主题之间自由切换时不会构建失败、不会丢文章、不会断外链。

---

## 目录

1. [原则与边界（什么必须一致，什么可以自由发挥）](#1-原则与边界)
2. [目录结构与示例内容](#2-目录结构与示例内容)
3. [内容契约（不可变）](#3-内容契约不可变)
4. [`.site.json` 与设置分工](#4-sitejson-与设置分工)
5. [必需路由与 Astro 构建配置](#5-必需路由与-astro-构建配置)
6. [头部 SEO 与安全基线](#6-头部-seo-与安全基线)
7. [国际化（i18n）、多语言外壳与图片规则](#7-国际化i18n多语言外壳与图片规则)
8. [接入新主题流程与验收清单](#8-接入新主题流程与验收清单)
9. [提交与 PR 规范](#9-提交与-pr-规范)

---

## 1. 原则与边界

### 允许自由发挥（主题的个性所在）

- 配色体系、字体组合、字号与间距、圆角、卡片或单栏排布、明暗细节
- 首页视觉结构与信息层次
- 站内搜索的交互形态（如 Pagefind、Fuse.js 等）
- 增强能力：阅读时间、文章目录（TOC）、置顶、上下篇导航、作品详情页等

### 不允许差异（平台硬契约）

- 内容目录路径与 frontmatter 契约字段
- 11 条必需路由的路径与基本行为（含小笺 `/notes/`；小笺不支持标签）
- 站点级设置与已声明主题选项的实际生效逻辑
- KaTeX 公式渲染（`features.katex` 默认 `true`）与共享代码高亮 / 复制按钮属于地板要求，不是可选项
- `<head>` SEO / 分享元信息与 URL 安全白名单
- 至少覆盖 `zh_CN` 与 `en` 的界面文案完整性
- 每个声明语言都构建按访客语言切换的外壳（见第 7.1 节）

---

## 2. 目录结构与示例内容

新增主题 `themes/<id>/` 时：

1. `<id>` 使用小写字母、数字和连字符（如 `fuwari`、`sphere`、`cactus`），与根目录 `themes.json` 中的 `id` 完全一致。
2. 保留上游项目的 `LICENSE` 文件（仅接收 MIT / Apache-2.0 / BSD 等宽松开源协议主题）。
3. **不要**在 `themes/<id>/` 中放入 `.github/`、`node_modules/`、`dist/`、`.astro/`（复制进用户仓库时会被跳过，也不应进入 git 历史）。
4. 必须自带可独立构建通过的 starter 内容，且**不得残留**上游作者姓名、演示站 `localhost` 链接或示例垃圾文章：
   - `src/content/posts/hello-world.md`
   - `src/content/projects/sample-project.md`
   - `src/content/notes/*.md`（至少一条示例小笺）
   - `src/content/spec/about.md`
   - `src/data/profile.json`
   - `src/data/site.json`
5. 在 `previews/<id>.png` 放置主题首页截图：建议尺寸 `1720×1334`，使用主题默认明暗与示例内容，**截屏前清空 `localStorage`**，不含真实个人信息。
6. 避免跨文件 Tailwind `@apply`（防止不同构建环境下样式解析失败）。

---

## 3. 内容契约（不可变）

Colophon 工作台只读写以下内容位置与字段。任何主题的 Content Collection schema 都必须兼容它们：

| 路径 | 契约字段 / 格式 | Schema 与兼容要求 |
|---|---|---|
| `src/content/posts/*.md` | `title`、`published`、`description`、`tags`、`cover` | **只允许扁平 `*.md`**，禁止 `<slug>/index.md`。schema 必须接受空字符串、未加引号的 `YYYY-MM-DD` 日期、`tags` 自动 trim 并去空项。 |
| `src/content/projects/*.md` | `title`、`cover`、`link`、`description`、`order`；可选 `start` / `end`（`YYYY-MM`，`end: present` 表示至今） | **只允许扁平 `*.md`**。schema 必须接受可选的 `start` / `end`，老作品没有这两个字段仍可构建。**禁止**强制要求 `published`、`tags`、`repoUrl` 等非契约字段。 |
| `src/content/notes/*.md` | `date`（`YYYY-MM-DD`）、正文 Markdown | **只允许扁平 `*.md`**；`date` 接受引号 / 未引号 / YAML Date；**不支持 `tags`**（旧文件残留 tags 字段忽略）；**不要**要求标题、摘要、封面或标签字段。slug 为 `YYYYMMDD-HHmm`（冲突加 `-2`），编辑日期不改文件名；排序 `date` 倒序，同日 slug 倒序。 |
| `src/content/spec/about.md` | 关于页 Markdown 正文 | 允许空 frontmatter（`---\n---`）；文件缺失或为空时回退显示 `profile.bio \|\| profile.tagline`，**绝不能**导致构建报错。 |
| `src/data/profile.json` | `name`、`tagline`、`avatar`、`bio`、`email`、`social[{name,url}]` | 首页、关于回退、页脚、RSS、JSON-LD 全部读它，禁止写死上游作者信息。 |
| `src/data/site.json` | 站点级设置 + 主题选项 | 主题必须自带完整默认文件；代码读取任意嵌套键时仍须防缺省（老站点切换过来时可能缺字段）。 |

补充要求：

- 主题自定义扩展字段（如 `draft`、`pinned`、`repoUrl`、`category` 等）必须全部为**可选且带默认值**。
- 不能因为 Colophon `validate()` 只发 warning 的合法输入（例如标题超过 120 字符、摘要为空、无标签、无封面）而拒绝构建。
- 切换主题时，Colophon 会按原始字节保留用户文章和 `src/content/spec/*`，并对 `src/data/site.json` 做深合并（保留用户已有值含 `false` / `0` / `""` / 数组，仅补缺省键）。主题代码不得假设 `site.json` 一定与默认模板完全同构。

---

## 4. `.site.json` 与设置分工

每套主题根目录必须提供 `.site.json`，供 Colophon 应用与 GitHub Actions 读取。

### 4.1 `.site.json` 结构

```json
{
  "id": "my-theme",
  "name": "My Theme",
  "demo": "https://gakkilov3.github.io/colophon-my-theme/",
  "build": {
    "packageManager": "pnpm",
    "node": "22",
    "command": "pnpm build",
    "output": "dist",
    "rewriteBase": true
  },
  "content": {
    "posts": "src/content/posts",
    "projects": "src/content/projects",
    "profile": "src/data/profile.json",
    "notes": "src/content/notes"
  },
  "postFields": ["title", "published", "description", "tags", "cover"],
  "projectFields": ["title", "cover", "link", "description", "order", "start", "end"],
  "languages": ["zh_CN", "en"],
  "options": [
    {
      "key": "themeColorHue",
      "label": "主题色",
      "labelEn": "Accent colour",
      "type": "number",
      "default": 250,
      "min": 0,
      "max": 360,
      "group": "look"
    },
    {
      "key": "postsPerPage",
      "label": "每页文章数",
      "labelEn": "Posts per page",
      "type": "number",
      "default": 8,
      "min": 1,
      "max": 50,
      "group": "content"
    },
    {
      "key": "features.rss",
      "label": "RSS 订阅",
      "labelEn": "RSS feed",
      "type": "boolean",
      "default": true,
      "group": "features"
    },
    {
      "key": "features.katex",
      "label": "KaTeX 公式",
      "labelEn": "KaTeX math",
      "type": "boolean",
      "default": true,
      "requires": "katex",
      "group": "features"
    }
  ],
  "routes": [
    { "path": "/", "label": "首页", "labelEn": "Home" },
    { "path": "/posts/", "label": "文章", "labelEn": "Posts" },
    { "path": "/archive/", "label": "归档", "labelEn": "Archive" },
    { "path": "/tags/", "label": "标签", "labelEn": "Tags" },
    { "path": "/projects/", "label": "作品", "labelEn": "Projects" },
    { "path": "/notes/", "label": "小笺", "labelEn": "Notes" },
    { "path": "/about/", "label": "关于", "labelEn": "About" }
  ],
  "capabilities": { "catalog": 1, "provides": ["archive", "tags", "pagination", "jsonld", "shareImage", "notes", "katex"] }
}
```

关键字段约束：

- `build.packageManager`：支持 `"npm"` | `"pnpm"` | `"bun"`。**重要**：凡声明 `"pnpm"`，主题的 `package.json` **必须**写 `"packageManager": "pnpm@<version>"`，否则 GitHub Actions 的 `pnpm/action-setup` 会直接失败。
- `build.rewriteBase`：如果主题部分资源或 Markdown 站内图片路径（如 `/uploads/x.png`）假定站点在域名根路径，设为 `true`，构建流程会自动按子路径重写 `href`/`src`/`srcset`/`url()`。
- `routes[]`：`path` 尾斜杠必须与实际生成路由一致；应用用它驱动「自定义菜单」选项并在换主题时裁剪无效菜单链接。
- `options[]`：支持点号嵌套键（如 `"features.rss"`）；`type` 支持 `"number" | "boolean" | "string" | "select" | "image"`，可选 `min`、`max`、`step`、`choices`、`group`、`hint`、`hintEn`。工作台渲染 `group` 为 `"look"` / `"content"` / `"features"` 的项（省略默认 `"look"`）。`type: "image"` 渲染为图片路径输入 + 上传 + 清除（`default` 必须是字符串）；`select` 的 `choices` 为 `{ value, label, labelEn? }[]`，默认值必须落在 choices 内。
- **能力必须对应可见效果**：`provides` / `requires` 只声明成品站上能明确看到变化的能力；只读字段或只影响 `accent-color` / `:focus-visible` / `::selection` 不算。`themeColor` 要求主色随 `themeColorHue` 明显变化（黑白极简主题不声明 `themeColorHue` / `themeColor`）。检查器会强制校验 `themeColor` 的选项/CSS 可见用法。

### 4.2 主题选项 vs 站点级设置

设置分两层：**主题选项**声明在 `.site.json#options`（由工作台 `/#/theme` 渲染）；**站点级设置**由 `/#/site` 直接写入 `src/data/site.json`，**不要**在 `.site.json#options` 中重复声明。

| 设置键（`src/data/site.json`） | 归属 | 主题必须实现的行为 |
|---|---|---|
| `themeColorHue` | 主题选项 | 0–360 色相在主色上生效（优先沿用主题原有配色变量方式）；仅在声明 `themeColor` 能力且主色明显变化时暴露，黑白极简主题不声明。 |
| `postsPerPage` | 主题选项 | 静态分页；按 `Number.isFinite(n) && n >= 1 ? Math.floor(n) : default` 兜底；总页数仅 1 页时隐藏分页器。 |
| `features.rss` | 主题选项 | 为 `false` 时 `/rss.xml` 输出空条目，并隐藏 `<head>` 中的 RSS 自动发现 `<link>`。 |
| `features.katex` | 主题选项 | 开关 KaTeX 公式渲染（必需主题选项：`type: "boolean"`、`default: true`、`requires: "katex"`；`capabilities.provides` 必须包含 `katex`，`src/data/site.json#features.katex` 默认 truthy）。检查器在构建产物中始终校验 `.katex` 标记与 KaTeX 样式，不会跳过。 |
| `banner.src` / `banner.position` | 主题选项 | 主题自带的整站头图。Fuwari 声明 `banner.src`（`type: "image"`，默认 `""`）与 `banner.position`（`type: "select"`，默认 `"center"`，choices 为 `top` / `center` / `bottom`），都 `requires: "banner"`。仅当值为非空安全资源地址（`/...` 或 `http(s)://`，拒绝 `//`、`javascript:`、`data:` 等）才启用头图；空值恢复无头图布局。图片署名不开放为选项。未声明 banner 选项的主题不显示；换主题时工作台保留隐藏值。 |
| `shareImage` | 站点级 | 站点级分享图路径或 URL：支持 `/...`、`http://` 与 `https://`（资源白名单拒绝 `//`、`javascript:`、`data:`、`mailto:`）。`og:image` 优先级：文章 `cover` → `site.json#shareImage` → 主题默认分享图；非文章页使用 `shareImage` → 主题默认。清空/为空回退主题默认；不安全地址被忽略。必须拼成带 `BASE_PATH` 与语言前缀的绝对地址。 |
| `features.robots` | 站点级 | 为 `false` 时 `robots.txt` 输出 `Disallow: /` 且不附带 `Sitemap:`，同时公开页面输出 `<meta name="robots" content="noindex, nofollow">`。 |
| `lang` | 站点级 | 驱动 `<html lang>`、`og:locale`、日期格式与全部界面文案；取值受 `.site.json#languages` 限制。 |
| `analytics.id` / `analytics.showOnSite` | 站点级 | **仅当** `analytics.id` 匹配 `/^[a-z0-9-]+$/i` 时才注入用户自己的 GoatCounter 公开脚本；禁止任何 Colophon 服务端代理或读取 API key。 |
| `identity.logo` / `favicon` / `footer` | 站点级 | 支持站内路径与 `https://` 外链（经过资源白名单校验）；非空时覆盖默认图标/页脚。 |
| `menu[]` | 站点级 | 非空时覆盖主题默认导航；`href` 经过导航白名单校验，站内路径自动拼接 `BASE_URL`。 |
| `verification.google` / `bing` | 站点级 | 非空时输出对应 `google-site-verification` / `msvalidate.01` meta 标签。 |

---

## 5. 必需路由与 Astro 构建配置

### 5.1 必需路由（11 条）

| 路由 | 要求 |
|---|---|
| `/` | 首页，恰好 1 个 `<h1>`；有空文章 / 空作品时的体面空状态，不出现上游占位文案。 |
| `/posts/<slug>/` | 文章详情页，文章标题用 `<h1>`（不是 `<div>` 或 `<h2>`）；草稿（`draft: true`）不生成公开页。 |
| `/projects/` | 作品列表页，恰好 1 个 `<h1>`，按 `order` 升序排列，**必须在 SSR HTML 中直接输出真实作品**（不能仅靠客户端 JS 渲染空壳）；带 `start`/`end` 的作品显示本地化时段。 |
| `/about/` | 关于页，恰好 1 个 `<h1>`，渲染 `src/content/spec/about.md`（缺失时回退 `profile.bio \|\| profile.tagline`）。 |
| `/archive/` | 内容时间线，恰好 1 个 `<h1>`，文章部分按年份倒序聚合；SSR 同时输出文章（`data-timeline="posts"`、锚点 `#posts`、`published` 倒序）与作品（`data-timeline="projects"`、锚点 `#projects`、`start` 倒序、`end: present` 本地化标注 至今/迄今/Present、无 `start` 作品按 `order` 升序排在末尾、带日期作品显示 `2024.09 — 至今` / `Sep 2024 — Present` 等本地化时段，项目项带 `data-project-period` / `data-project-order`）。 |
| `/tags/` | 标签索引与标签聚合页，恰好 1 个 `<h1>`；只收文章标签（小笺不支持标签）。标签 slug 必须规范化为安全单段（例如 `A/B` 与 `A B` 合并，绝不产生多级斜杠路径）。带分页的标签页与文章列表一样输出带 base / 语言前缀的 `rel="prev"` / `rel="next"`。 |
| `/notes/` | 小笺热力图页（0.4 起地板要求），恰好 1 个 `<h1>`；SSR 输出 GitHub / flomo 风格最近一年活动热力图（`data-notes-heatmap`、53 列 × 7 行、窗口内 365 个日期格 `data-notes-heatmap-cell`、本地化月份标签 `data-notes-heatmap-month`、0–4 级图例、有内容的日期格带 `data-notes-day="YYYY-MM-DD"` / `data-note-count` / `data-note-level` 与 `href="#note-YYYY-MM-DD"` 点击跳转）与按「月 → 日」聚合时间线（`data-note-month-group` / `data-note-day` / `data-note-slug`，当天分组 `id="note-YYYY-MM-DD"`）；套用主题主色 / accent，单色主题保持单色；空状态本地化；默认导航含本地化「小笺」入口并高亮当前页；内容卡片 `data-count="notes"` 与 `/notes/` 链接（带 base / 语言前缀）。小笺**不支持标签**，不得生成 `/notes/tag/` 页面、标签筛选或标签样式；小笺不进 `/archive/`、`/rss.xml`、`/tags/`、站内搜索。 |

| `/404` | 生成 `dist/404.html`，恰好 1 个 `<h1>`，带返回首页链接与完整 `<head>`。 |
| `/rss.xml` | 有效 RSS XML，过滤草稿，链接正确包含 `BASE_URL`，站点信息读 `profile.json`；受 `features.rss` 控制。 |
| `/robots.txt` | 动态生成，包含带 `BASE_URL` 的 `Sitemap:` 声明；受 `features.robots` 控制。若使用 `astro-robots-txt` 集成，必须直接给集成传 `policy` 和 `sitemap`，不要另写会被遮蔽的 `src/pages/robots.txt.ts`。 |
| `/sitemap-index.xml` | 由 `@astrojs/sitemap` 生成，配置 `lastmod: new Date()`；若有 `filter`，先剥离 `BASE_PATH` 前缀再匹配相对路径。 |

旧路径兼容（如原主题使用 `/blog/`、`/work/`）：保留带 `BASE_URL` 的静态跳转页（含 `canonical` + `meta http-equiv="refresh"` + `location.replace` + `noindex`），并从 `sitemap` 中过滤掉，保证既有外链不失效。

### 5.2 `astro.config.*` 必备配置

```js
const basePath = process.env.BASE_PATH || "/";
const basePrefix = basePath.replace(/\/+$/, "");

export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: basePath,
  integrations: [
    sitemap({
      lastmod: new Date(),
      filter: (page) => {
        const pathname = new URL(page).pathname;
        const rel =
          basePrefix && (pathname === basePrefix || pathname.startsWith(`${basePrefix}/`))
            ? pathname.slice(basePrefix.length) || "/"
            : pathname;
        return !/^\/(blog|work)(\/|$)/.test(rel);
      },
    }),
  ],
});
```

---

## 6. 头部 SEO 与安全基线

### 6.1 `<head>` 必输出项

每张公开 HTML 页面（含 `/404`，不含旧路径跳转页）必须输出：

- 绝对 `canonical` URL（包含 `BASE_PATH`）
- 单条 JSON-LD：文章详情页为 `BlogPosting`，其余页面（首页、归档、作品、关于、标签、404、分页列表）为 `WebSite`；序列化后必须转义 `<`、`>`、`&`、`\u2028`、`\u2029`（防 `</script>` 注入）
- Open Graph：`og:type`、`og:title`、`og:description`、`og:url`、`og:site_name`、`og:locale`、`og:image`
- Twitter Card：`twitter:card`、`twitter:title`、`twitter:description`、`twitter:image`
- 分享图优先级：文章 `cover` → `site.json#shareImage` → 主题自带且**真实存在于 `public/`** 的默认分享图；非文章页使用 `site.json#shareImage` → 主题默认。拼成含 `BASE_PATH`（非默认语言外壳含语言前缀）的绝对地址；`shareImage` 清空/为空回退主题默认，不安全地址被忽略
- 分页列表页在存在上一页 / 下一页时输出 `<link rel="prev">` / `<link rel="next">`，href 为带 `BASE_PATH` 与语言前缀且不重复拼接的绝对地址
- `theme-color`（建议明暗成对）
- 站长验证码（`verification.google` / `verification.bing` 有值时）

### 6.2 安全与可访问性基线

所有来自用户内容或 `profile.json` / `site.json` 的 URL，在渲染前必须做协议白名单校验（协议大小写不敏感，均拒绝 `javascript:`、`data:`、protocol-relative `//`）：

- **导航 / 联系链接**（`profile.social[].url`、`project.link`、`menu[].href`）：仅允许 `/`（非 `//`）、`http://`、`https://`、`mailto:`
- **资源 / 图片地址**（`identity.logo`、`identity.favicon`、`post.cover`、`project.cover`、`profile.avatar`）：仅允许 `/`（非 `//`）、`http://`、`https://`（**拒绝 `mailto:`**）

其他底线：

- 所有 `target="_blank"` 链接必须附带 `rel="noopener noreferrer"`。
- 每张页面恰好 1 个 `<h1>`（避免导航栏 logo 也用 `<h1>` 或文章标题只用 `<div>`）。

---

## 7. 国际化（i18n）、多语言外壳与图片规则

### 7.1 多语言外壳（硬要求）

`.site.json#languages` 声明的每种语言（至少 `zh_CN` 与 `en`）都必须从同一份内容构建一套外壳。默认语言（`src/data/site.json#lang`）在站点根路径，其余语言在 `/<code>/`（例如 `/repo/en/posts/hello-world/`）。用户正文永远不翻译。

- 默认语言页面在首屏前选访客语言：`localStorage["colophon-lang"]`（手动选择优先）→ `navigator.languages` 精确匹配 → 主语言回退 → 默认语言；非默认语言构建不跳转。
- 页脚语言切换器列出全部声明语言、弱化当前语言、切换时写入 `colophon-lang`，链接带站点根 base（例如 `/repo/zh_TW/about/`）。**不得**出现重复拼接的 base（如 `/repo/en/repo/...`）。
- 每张页面为全部声明语言输出 `<link rel="alternate" hreflang="...">`。
- 404 页面**不得**执行语言重定向：任意不存在的路径不能再被加语言前缀，否则会无限循环。
- 根路径（`BASE_PATH=/`）与项目子路径（`/repo/`）构建都必须通过。只有用户写的根相对链接（`/uploads/...`、`/posts/...`）才补当前语言前缀；已经带站点根 base 的链接原样保留。
- 切换语言只改 URL 前缀与外壳文案，绝不改动 Markdown 正文。

### 7.2 i18n 最低要求

- 至少完整覆盖 `zh_CN` 与 `en`，包括：导航栏、首页区块标题、文章/作品列表、分页控件、归档、标签、搜索框与空结果、关于页回退文案、页脚、日期格式、空状态提示、404 页面以及按钮的 `aria-label`。
- 切换 `site.json#lang` 只改变外壳语言，不改动用户 Markdown 正文。
- `<html lang>` 将下划线转为连字符（`zh_CN` → `zh-CN`，`en` → `en`）；`og:locale` 将 `en` 映射为 `en_US`。

### 7.3 图片规则

- 正文图片以及头像、封面等非首屏 `<img>` 必须带 `loading="lazy"` 与 `decoding="async"`。
- 指向 `public/` 下的本地图片，在构建期通过 rehype / Markdown 插件读取真实宽高并输出 `width` 与 `height`：
  - 先对路径 `decodeURIComponent`（兼容中文与空格文件名）；
  - 通过 `fs.realpathSync` 校验路径未越界出 `public/`；
  - 远程图片或读取不到尺寸的本地图片只保留 `loading="lazy"` 和 `decoding="async"`，**不得**伪造固定宽高。
- **禁止**在构建期改写用户 Markdown 里的图片 `src` 或自动转成 WebP。

---

## 8. 接入新主题流程与验收清单

### 第 1 步：完成主题源码与 `.site.json`

放入 `themes/<id>/`，补齐第 2–7 节的所有契约要求与示例内容。

> 提醒：本地构建时务必保留至少 1 篇带封面和标签的文章、1 个作品和 `about.md`；**同时测一次空文章 / 空作品态**，确保静态路由与空状态均无报错。

### 第 2 步：本地双路径构建与静态检查

在主题目录执行根路径和子路径两次完整构建（以 `pnpm` 为例，`npm` 主题替换为对应命令）：

```bash
cd themes/<id>
pnpm install
pnpm astro check

# 1) 根路径（模拟 <username>.github.io）
rm -rf dist && SITE_URL=https://example.github.io BASE_PATH=/ pnpm build

# 2) 项目子路径（模拟 <username>.github.io/demo/）
rm -rf dist && SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build
```

对构建产物 `dist/` 逐项核对：

- [ ] 11 条必需路径产物全部存在：`index.html`、`posts/hello-world/index.html`、`projects/index.html`、`about/index.html`、`archive/index.html`、`tags/index.html`、`notes/index.html`、`404.html`、`rss.xml`、`robots.txt`、`sitemap-index.xml`；且不存在 `notes/tag/` 目录
- [ ] 上述每张 HTML 页面均满足：`<h1>` 数量 = 1、存在绝对 `canonical`、存在 `application/ld+json`、存在 `og:image`、存在 `theme-color`
- [ ] `dist/` 中无 `localhost` 链接、无上游作者姓名残留
- [ ] `robots.txt` 中 `Sitemap:` 指向带正确 `BASE_PATH` 的 `sitemap-index.xml`；`features.robots: false` 时输出 `Disallow: /` 且页面带 `noindex`
- [ ] `sitemap-0.xml` 包含 `<lastmod>` 且不包含旧跳转路径
- [ ] 分别将 `src/data/site.json#lang` 切到 `zh_CN` 与 `en` 构建，核对 `<html lang>`、`og:locale` 与界面文案无遗漏
- [ ] 每种声明语言都有产物目录（非默认语言在 `/<code>/`）；页脚切换链接不重复 base；`404.html` 不含语言重定向

### 第 3 步：登记 `themes.json`、放缩略图与主题演示站

0. 建立或维护主题演示站，仓库命名为 `colophon-<id>`（例如 `colophon-cactus`、`colophon-sphere`）。它基本是上游主题的 fork，不做或仅作最小修改，只用于展示主题效果；内部内容不需要填充，可保持上游模板原样。不要与 Colophon 产品演示 / 测试站 `colophon-demo` 混淆。`themes/template`（Colophon Starter）只是开发模板与 CI/检查器样例，**不要**登记进面向用户的 `themes.json`。
1. 添加 `previews/<id>.png`（1720×1334）。
2. 在根目录 `themes.json` 追加条目：

```json
{
  "id": "<id>",
  "name": "Theme Name",
  "description": "一句话说明风格与适用场景。",
  "demo": "https://gakkilov3.github.io/colophon-<id>/",
  "dir": "themes/<id>",
  "thumb": "https://raw.githubusercontent.com/GakkiLov3/colophon-themes/main/previews/<id>.png"
}
```

### 第 4 步：真站端到端验收（合入前必做）

本地构建通过不算验收完毕。推送分支 / 合入测试后，在 <https://colophonapp.pages.dev/app/> 用该主题新建测试站（或从现有主题切换过去）并发布一次，对真实线上站点逐条 `curl` 验证：

```bash
BASE="https://<your-user>.github.io/<test-repo>"
for seg in "" "posts/hello-world/" "projects/" "about/" "archive/" "tags/" "notes/" "rss.xml" "robots.txt" "sitemap-index.xml"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/$seg")
  echo "$code  $BASE/$seg"
done
# 另外确认 404 页面与 og:image 资源实际可访问（HTTP 200）
```

同时在真实浏览器中检查：

- [ ] 首页、文章、作品、关于、归档、标签、小笺热力图（主题主色或单色主题配色）、404 视觉正常、明暗切换正常；点击有内容的日期方块能跳到时间线当天；默认导航「小笺」与内容卡片计数正确；不存在小笺标签 UI / 路由
- [ ] 修改主题色（`themeColorHue`）、每页文章数（`postsPerPage`）、站点语言（`zh_CN` ↔ `en`）并发布后生效
- [ ] 从每种语言页面切换语言（含页脚切换器，以及访问不存在的路径时）都落到正确页面，不重复 base、不循环重定向
- [ ] 从该主题切到 `fuwari` 再切回来，文章、作品、小笺、关于页与设置均未丢失

---

## 9. 提交与 PR 规范

- **小步提交**：一条 commit 只做一件事；commit message 使用英文，推荐格式：
  - 新增主题：`feat(themes): add <id>`
  - 修复单个主题：`fix(<id>): <summary>`
  - 多主题同步改造：`fix(themes): <summary>`
  - 文档更新：`docs: <summary>`
- **PR 描述请附带**：
  - 变更说明与影响范围（新增主题请标明上游仓库与协议）
  - 根路径与子路径本地构建命令输出
  - 真站验收 URL 与路由 `curl` 检查结果
  - 如涉及视觉变化，附明/暗两张截图

---

## 10. 0.3.5–0.4 主题架构补充

- **共享实现**：`_shared/` 为唯一来源，`pnpm sync:kit` 同步到每套主题 `src/_colophon/`；主题不得复制 head / i18n / robots / analytics / social / multilingual / markdown / images / notes / 复制按钮的实现。修改共享文件后必须同步，CI 用 `pnpm sync:kit:check` 检查零漂移。
- **能力目录**：`.site.json` 必须包含 `capabilities: { catalog: 1, provides: [...] }`；选项用 `requires` 声明依赖能力（如 `postsPerPage -> pagination`、`themeColorHue -> themeColor`、`features.katex -> katex`、`banner.src` / `banner.position -> banner`）。应用只显示主题声明支持的能力对应的选项；未声明不显示。
- **多语言外壳是硬要求**：所有主题（包括新主题）必须支持 `.site.json#languages` 声明的全部语言（至少 `zh_CN` + `en`）。先跑 `pnpm sync:kit` 再 `pnpm check:theme <id>`，检查器会以小号临时内容做根路径 `/` 与子路径 `/demo/` 两次构建，验证 head、语言目录、页脚切换链接不重复 base、404 无语言重定向。
- **通用 Markdown**：所有主题必须渲染 Admonitions、GitHub 卡片 `::github{...}`、Spoiler `:spoiler[...]`、`::video{src="..."}`；插件与基础样式在 `_shared/markdown.ts` / `_shared/markdown.css`。共享插件同时支持 remark/rehype（Astro 4/5）与 Satteri（Astro 7）。
- **数学公式（KaTeX）**：所有合入主题的地板要求——`.site.json` 必须在 `capabilities.provides` 声明 `katex` 并声明 `features.katex` 布尔选项（`default: true`、`requires: "katex"`），`src/data/site.json#features.katex` 默认 truthy；通过主题现有 Markdown 管线解析 `$...$` / `$$...$$`，并引入 `katex/dist/katex.css`。检查器始终断言构建产物含 `.katex` 标记与 KaTeX 样式，不会静默跳过。
- **代码高亮 + 复制按钮**：代码块必须语法高亮（Expressive Code 或 Shiki）。在布局中引入 `_colophon/CodeCopy.astro`：输出隐藏的 `data-colophon-code-copy` 标记与本地化文案（`复制代码` / `Copy code`、`已复制` / `Copied`），并用无框架脚本给没有复制按钮的普通 `<pre>` 补充按钮（Expressive Code 保留自有按钮），样式在 `_shared/markdown.css`。
- **Banner 选项**：支持 `type: "image"` 选项（Fuwari 的 `banner.src`，默认 `""`）与 `banner.position`（`select`：`top` / `center` / `bottom`）。仅当 `banner.src` 为非空安全资源地址（`/...` 或 `http(s)://`，拒绝 `//`、`javascript:` 等）时开启头图；本地 `/uploads/...` 路径必须正确带上 `BASE_PATH`；空值恢复无头图布局。署名不开放；未声明 banner 选项的主题不显示，换主题时应用保留隐藏值。
- **归档时间线**：`/archive/` 同时包含文章时间线与作品时间线，分别输出 `data-timeline="posts"` / `data-timeline="projects"`。
- **社交与微信**：`profile.social` 非空时在首页 / 关于 / 页脚至少一处渲染；使用 `_shared/social.ts` 的统一内联 SVG 图标；微信条目不生成 `<a>`，显示图标 + 微信号纯文本；未知平台回退通用链接图标。
- **作品时段与时间线（0.3.7）**：`src/content/projects/*.md` 接受可选 `start` / `end`（`YYYY-MM`，`end: present`）；`.site.json#projectFields` 包含 `start`、`end`。共享 `_shared/i18n.ts` 提供 `formatProjectPeriod(start, end, lang)`（`zh_CN`/`zh_*`：`YYYY.MM — 至今`，`zh_TW` 用 `迄今`；非中文：`Mon YYYY — Present`）。`/archive/` 保留锚点 `#posts` / `#projects` 与 `data-timeline`，作品按 `start` 倒序、无日期按 `order` 排在末尾，项目项标记 `data-project-period` / `data-project-order`；`/projects/` 仍按 `order` 并在有时段时显示本地化时段。
- **内容入口（0.3.7）**：Fuwari 侧栏把原 Categories 卡片位置改为「内容 / Content」卡片（`data-content-card`），SSR 输出文章 / 作品 / 小笺计数（`data-count="posts"` / `"projects"` / `"notes"`），链接到 `/archive/#posts`、`/archive/#projects`、`/notes/`（经 `url()` / `BASE_URL` 带 base 与语言前缀）；Tags 卡片（`id="tags"`）保持独立。Cactus / Sphere / template 在页脚提供等价可见入口并使用相同标记与 SSR 计数。
- **站点分享图与头部（0.3.7）**：主题布局读取经白名单净化的 `site.json#shareImage`，把 `siteShareImage` 传给共享 `Head`；`og:image` 优先级为文章 `cover` → 站点分享图 → 主题默认（非文章页用站点分享图 → 主题默认）。共享 `Head` 新增 `prevUrl`/`nextUrl`，输出带 base 与语言前缀的绝对 `rel="prev"` / `rel="next"`。JSON-LD 在文章页为 `BlogPosting`，其余页面为 `WebSite`，每页恰好 1 条。
- **小笺（0.4 地板能力，无标签）**：`capabilities.provides` 含 `notes`、`content.notes` 必填、`routes` 含 `/notes/`；所有主题实现 `/notes/`：最近一年活动热力图（GitHub / flomo 风格，套用主题主色或单色主题配色）+ 点击有内容的日期格跳到当天的「月 → 日」时间线（含导航 / 内容卡片 / 空状态），不存在 `/notes/tag/` 页面或标签 UI。分组、排序、热力图矩阵、强度与 URL 统一由 `_shared/notes.ts` 提供，基础样式 `_shared/notes.css`；视觉细节属于主题差异。检查器对每套主题无条件注入跨月 / 同日两条 fixture 并校验 365 个日期格、强度分级、本地化月份标签、图例、点击跳转、时间线排序、无标签产物，且验证无小笺空状态与缺目录构建。
- **模板与检查命令**：最小合规主题见 `themes/template`（独立模板仓库 `colophon-theme-template`）。契约总表与检查器说明见 [THEMES.md](./THEMES.md)。新主题合入前必须 `pnpm check:theme <id>` 通过并完成真站验收。检查器现注入 2 篇 fixture 文章（加 starter 共 3 篇以验证分页）与 2 个 fixture 作品（加示例作品共 3 个；present + 结束月份）、生成的 PNG 分享图 / 头图、fixture 标签（两篇 fixture 文章都带 `check`）、`$E = mc^2$`、`js` 代码块与原始 `<iframe>`，校验 JSON-LD 类型、必查的 `.katex` 标记与 KaTeX 样式、高亮与复制按钮钩子、视频 iframe、作品时间线排序与多语言时段、`/projects/` 的 `order`、内容卡片计数与链接、根路径 / 子路径 / `/en/` 的分享图 `og:image`、分页 `rel=prev/next`（含最后一页无 `next` 与 Cactus `/tags/check/2/` 等标签分页）、以及声明了 banner 时的头图输出。
