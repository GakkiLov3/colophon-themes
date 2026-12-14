## 变更说明

<!-- 这个 PR 改了什么、为什么改、影响哪些主题。 -->

## 契约检查

- [ ] 内容路径符合契约（`src/content/posts/*.md`、`src/content/projects/*.md`、`src/content/spec/about.md`、`src/data/profile.json`、`src/data/site.json`）
- [ ] `.site.json` 声明的设置项都实际生效，且与 `capabilities` / `requires` 一致
- [ ] 共享实现来自 `_shared/`（已运行 `pnpm sync:kit`，`src/_colophon` 无漂移）
- [ ] 每张页面恰好 1 个 `<h1>`；SEO head 走共享实现（canonical / JSON-LD / og:image / theme-color）
- [ ] 多语言外壳：每种声明语言都有产物，页脚切换不重复 base，404 不重定向
- [ ] 通用 Markdown：Admonitions / GitHub 卡片 / Spoiler / `::video` 可渲染
- [ ] 归档同时包含文章与作品时间线；社交链接使用共享图标（微信 = 图标 + 微信号纯文本）
- [ ] 本地 `pnpm check:theme <id>` 通过（根路径与子路径构建）
- [ ] 已在真实站点验证：URL：
