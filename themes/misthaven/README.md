# Misthaven for Colophon

安静极简博客主题，Colophon 0.6.6 适配版。上游为 [CnBarrier404/astro-theme-misthaven](https://github.com/CnBarrier404/astro-theme-misthaven)（MIT）；本主题以 `themes/template` 共享层 + Astro 5 + 原生 CSS 重建，不引入上游评论系统。

## 保留的视觉与能力

- 雾面留白的浅色 / 深色双主题（`localStorage["colophon.theme"]` + 跟随系统），窄栏居中阅读布局、衬线展示标题与斜体 tagline、柔雾渐变背景、无明显分割线的简洁头部与居中的圆角卡片。
- `themeColorHue`（默认 210 雾气蓝，number 0–360）驱动圆标、链接、hover 与强调；小号文字主色表面在亮色下混合深墨、暗色下使用浅亮色相 + 深墨，保持可读对比度。
- 选项：`themeColorHue`、`postsPerPage`、`features.rss`、`features.katex`。
- 完整 Colophon 地板：文章 / 作品 / 小笺 / 标签 / 纯归档 / About / 顶栏 SearchBox + `/search/` 共享搜索 / 文章与作品分享 + 本地二维码 / GitHub 卡片 best-effort / 365 天小笺热力图 / 逐条译文 + `about.en.md` + 双语壳 / 内容卡片 / `Powered by Colophon` / KaTeX。
- 上游分类映射为标签（不新增分类模型），归档为纯时间线；删除 Artalk 评论与相关依赖；作品列表 / 详情、小笺、译文与多语言外壳为 Colophon 适配新增。

## 开发

```bash
pnpm install
pnpm build
pnpm check
```
