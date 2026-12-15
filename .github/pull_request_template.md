## 变更说明

<!-- 这个 PR 改了什么、为什么改、影响哪些主题。 -->

## 契约检查

- [ ] 内容路径符合契约（`src/content/posts/*.md`、`src/content/projects/*.md`、`src/content/spec/about.md`、`src/data/profile.json`、`src/data/site.json`）
- [ ] `.site.json` 声明的设置项都实际生效，且与 `capabilities` / `requires` 一致；能力必须对应成品站可见效果（`themeColor` 必须让主色可见变化，黑白主题不声明）
- [ ] 共享实现来自 `_shared/`（已运行 `pnpm sync:kit`，`src/_colophon` 无漂移）
- [ ] 每张页面恰好 1 个 `<h1>`；SEO head 走共享实现（canonical / JSON-LD / og:image / theme-color）
- [ ] 多语言外壳：每种声明语言都有产物，页脚切换不重复 base，404 不重定向
- [ ] 通用 Markdown：Admonitions / GitHub 卡片 / Spoiler / `::video`（YouTube + Bilibili 懒加载 iframe、未知降级、原始 `<iframe>`）可渲染
- [ ] KaTeX（`features.katex`）输出 `.katex`；代码块高亮并通过共享 `_shared/CodeCopy.astro` 提供复制按钮（本地化 `aria-label`）
- [ ] 若主题声明 `banner` 能力：`banner.src` / `banner.position` 生效（根路径与子路径带 `BASE_PATH`），空值恢复无头图；credit 未开放
- [ ] 作品支持可选 `start` / `end`（`YYYY-MM`、`end: present`）；`.site.json#projectFields` 含 `start`/`end`；`/projects/` 按 `order`，`/archive/` 文章按 `published` 倒序、作品按 `start` 倒序且无日期按 `order` 在末尾，带 `#posts`/`#projects` 锚点与本地化时段
- [ ] 首页 / 归档的「内容」卡片 SSR 计数正确并链接到带 `BASE_PATH`/语言前缀的 `/archive/#posts`、`/archive/#projects`；Fuwari Tags 卡片保持独立
- [ ] `site.json#shareImage`（安全白名单）按「文章封面 → 站点分享图 → 主题默认」生效，`og:image` 绝对且带 base/语言前缀；空值回退主题默认
- [ ] 文章页 JSON-LD 为 `BlogPosting`、其余页面为 `WebSite` 且每页恰好 1 条；分页列表页输出 base/语言正确的 `rel="prev"` / `rel="next"`
- [ ] 归档同时包含文章与作品时间线；社交链接使用共享图标（微信 = 图标 + 微信号纯文本）
- [ ] 本地 `pnpm check:theme <id>` 通过（根路径与子路径构建）
- [ ] 已在真实站点验证：URL：
