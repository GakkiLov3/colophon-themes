# Firefly（Colophon Theme）开发说明

这是 `CuteLeaf/Firefly` 6.17.0（MIT）为 **Colophon 0.6.1** 适配的主题，位于 `colophon-themes/themes/firefly`。内容与内容路径由 Colophon 主题契约统一规定，上游自有内容目录与构建脚本均已替换。

## 目录

- 固定内容目录：`src/content/posts/<slug>.md`、`src/content/projects/<slug>.md`、`src/content/notes/<slug>.md`、`src/content/spec/about.md`，译文使用 `<slug>.<locale>.md` 与 `about.<locale>.md`。
- 站点数据：`src/data/profile.json`、`src/data/site.json`；站点构建语言 / 能力 / 选项由 src/site.ts、`src/_colophon/` 共享层与 `.site.json` 读取。
- 主题源码：`src/pages/`、`src/layouts/`、`src/components/`、`src/config/`、`src/utils/`、`src/i18n/`、`src/styles/`。
- 共享层 `src/_colophon/` 由 `colophon-themes/scripts/sync-kit.mjs` 从上游 `_shared/` 同步，不要手改副本。

## 构建与检查

使用 pnpm 与 Node 22（`>=22.23.4`）；主题根目录直接遵循 `.site.json`：

- `pnpm dev` / `pnpm start`：本地 Astro 开发服务器。
- `pnpm check`：`astro check`（需 0 errors；保留上游 hints 时不要新增 warnings）。
- `pnpm type-check`：`tsc --noEmit`。
- `pnpm build`：`node src/_colophon/build-multilingual.mjs`，按 `SITE_LANG`、`SITE_LANGUAGES`、`BASE_PATH` 构建默认语言与译文外壳并产出 `dist/`。构建前共享脚本会尽最大努力预热 GitHub 卡片（4 秒总时限，失败不阻塞构建），并保留 `COLOPHON_GITHUB_CARDS` 外部注入作为确定性输入。
- `pnpm preview`：预览本地构建产物。
- 主题契约检查在 `colophon-themes` 根目录执行：`pnpm check:theme firefly` 与 `pnpm sync:kit:check`。

**不再存在**上游的 `pnpm new-post`、图标 / LQIP / 字体子集 / Pagefind / VNDB 生成脚本；不要在文档或 CI 中调用它们。

## 0.6.1 共享地板

- 站内搜索：共享 `SearchBox` + `buildSearchRecords`，只索引文章与作品（草稿与译文不重复），不索引小笺。Firefly 顶部搜索按钮指向 `/search/` 页面。
- 分享：文章 / 作品详情使用共享 `Share`（复制 canonical URL、可选系统分享、内置 `qrcode.js` 本地生成 SVG 二维码，无第三方请求）。小笺没有分享入口。
- GitHub 卡片：`::github{repo="owner/name"}` 在构建前做 best-effort 静态增强；未命中缓存的仓库保留运行时回退卡片与本地化加载 / 失败文案。
- 小笺：复用共享热力图与时间线（`_shared/notes.ts` / `notes.css`），不进入归档、搜索、标签或 RSS。

## 已移除的上游模块

评论、留言板、友链、动态 / 说说、独立相册、赞助 / 打赏、番剧 / 游戏 / 书单 / 影视追踪、Live2D / Spine 模型均已删除对应路由、配置、类型与组件，不提供隐藏开关。保留的 Firefly 特色：Banner 壁纸（`banner.src` / `banner.position` 由 `site.json` 配置并受 `.site.json` 白名单校验）、卡片侧栏、站点统计与日历（由本地 `/api/allPostMeta.json` 静态端点供数，不请求第三方接口）、项目列表筛选、字数统计与阅读时间、TOC、明暗模式与阅读设置。

## 代码约定

- Astro / Svelte 组件使用 PascalCase，配置文件使用 camelCase 并以 `Config.ts` 结尾，工具函数使用 kebab-case。
- 样式跟随现有 Tailwind 4 / CSS 变量体系；来源于 `site.json` 的颜色、语言、站名、Banner、页脚与资料字段必须通过 `src/site.ts` 读取，不要写死上游姓名或站点名。
- 所有 `target="_blank"` 链接必须带 `rel="noopener noreferrer"`。
- 修改共享层内容时改 `colophon-themes/_shared/`，然后运行 `node scripts/sync-kit.mjs`。
