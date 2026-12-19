# Multiterm for Colophon

终端极客风格的程序员博客主题，Colophon 0.6.8 适配版。上游为 [stelcodes/multiterm-astro](https://github.com/stelcodes/multiterm-astro)（MIT）；本主题以 `themes/template` 共享层 + Astro 5 + 原生 CSS 重建，`site.config.ts` 的配色 / 选项映射到 Colophon `.site.json` 与 `themeColorHue`。

## 保留的视觉与能力

- 终端气质：全等宽排印、窗口圆点标题栏、`$` 命令提示符与闪烁光标（`prefers-reduced-motion` 下静止）、`##` 小节标题、`[01]` 编号、项目列表 `drwxr-xr-x` 行、虚线分隔与 `$ echo` 页脚；明暗主题（`localStorage["colophon.theme"]` + 跟随系统）。
- `themeColorHue`（默认 142 终端绿，number 0–360）驱动提示符、强调、代码框、链接与主按钮；亮色为深绿色表面 + 浅墨，暗色为亮绿色表面 + 深墨，保持可读对比度。
- 选项：`themeColorHue`、`postsPerPage`、`features.rss`、`features.katex`；系统等宽字体栈（不打包字体文件）。
- 完整 Colophon 地板：文章 / 作品 / 小笺 / 标签 / 纯归档 / About / 顶栏 SearchBox + `/search/` 共享搜索 / 文章与作品分享 + 本地二维码 / GitHub 卡片 best-effort / 365 天小笺热力图 / 逐条译文 + `about.en.md` + 双语壳 / 内容卡片 / `Powered by Colophon` / KaTeX。
- 删除 Giscus 评论及依赖；补作品 Markdown 详情、小笺热力图、标签、纯归档、多语言与共享搜索 / 分享 / GitHub 卡片；不保留独立相册 / 友链等排除模块。

## 开发

```bash
pnpm install
pnpm build
pnpm check
```
