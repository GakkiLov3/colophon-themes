# Zaggonaut for Colophon

复古高对比个人站主题，Colophon 0.6.7 适配版。上游为 [RATIU5/zaggonaut](https://github.com/RATIU5/zaggonaut)（MIT）；本主题以 `themes/template` 共享层 + Astro 5 + 原生 CSS 重建，上游 `configuration.toml` 的站点设置迁到 Colophon `src/data/site.json` / `.site.json`。

## 保留的视觉与能力

- 复古黑白高对比：细横纹纸面、粗描边卡片、偏移硬阴影、等宽粗体小标签、棱角几何（切角方块 + 旋转描边方框）与像素感大标题；明暗主题（`localStorage["colophon.theme"]` + 跟随系统）。
- `themeColorHue`（默认 152 祖母绿，number 0–360）驱动强调色、marquee 底色与色块；小号文字的主色表面在亮色下混合深色、暗色下用亮色相 + 深墨，保证可读对比度。
- 选项：`themeColorHue`、`postsPerPage`、`features.rss`、`features.katex`。
- 完整 Colophon 地板：文章 / 作品 / 小笺 / 标签 / 纯归档 / About / 顶栏 SearchBox + `/search/` 共享搜索 / 文章与作品分享 + 本地二维码 / GitHub 卡片 best-effort / 365 天小笺热力图 / 逐条译文 + `about.en.md` + 双语壳 / 内容卡片 / `Powered by Colophon` / KaTeX。
- 系统字体栈（不打包字体文件）；作品 frontmatter 映射为 Colophon `cover/link/start/end/order` 升序；归档纯时间线，无独立相册 / 评论 / 友链等排除模块。

## 开发

```bash
pnpm install
pnpm build
pnpm check
```
