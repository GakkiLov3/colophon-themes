# Whono × Colophon

Whono 是 Colophon 的「中文极简双栏写作」主题：衬线排印、可手写的圆点侧栏导航、阅读模式、手写感注释与图片排版。上游为 [cxro/astro-whono](https://github.com/cxro/astro-whono)（MIT），本目录是按 Colophon 主题契约（0.6.3 地板）适配后的版本。

## 保留的 Whono 特色

- 左固定侧栏（站点名 / 斜体手记 / 圆点导航 / 搜索 / 书架 · RSS · 外观按钮）+ 右正文单列，窄屏折叠为顶部横向导航。
- 原生本地字体子集（LXGW WenKai Lite、Noto Serif SC，全部 woff2）与奶油白 / 炭黑配色；`prefers-reduced-motion` 下停止过渡。
- 三态外观（浅色 / 跟随系统 / 深色，`localStorage["whono.theme-mode"]`）、文章 / 作品详情页的沉浸阅读模式（隐藏侧栏与页脚、加大正文；正文右下角浮动退出按钮，也支持 Escape 退出并归还焦点）。
- 正文支持表格、引用、代码块与复制按钮、KaTeX 公式；`:::note` / `:::tip` / `:::warning` 使用共享 Admonitions，额外保留 `:::info` 手写感注释、`:::details` / `:::spoiler`、`<figure class="figure--sm|md|lg|full|left|center|right">` 图注与 `<ul class="gallery cols-2|cols-3">` 图库（原始 HTML，同一 rehype 管线补齐懒加载与真实宽高）、`==高亮==`、GitHub 卡片与共享 Markdown 能力。
- 主题主色 `themeColorHue`（默认 0，按构建语言生成可见的朱红主色与暗色珊瑚主色）。

## Colophon 契约

- 固定内容目录：`src/content/posts/<slug>.md`、`src/content/projects/<slug>.md`、`src/content/notes/<slug>.md`、`src/content/spec/about.md`（含 `<slug>.<locale>.md` 逐条译文）与 `src/data/{profile,site}.json`。
- 路由：`/`、`/posts/`（分页）、`/posts/<slug>/`、`/projects/`、`/projects/<slug>/`（完整 Markdown 正文与本地化时段）、`/notes/`（365 天热力图 + 时间线）、`/archive/`（纯双时间线，无筛选）、`/tags/`、`/tags/<tag>/`、`/search/`、`/about/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`。
- 共享地板：`search / share / github.cards` 来自 `src/_colophon/`（`pnpm sync:kit` 同步，29 个文件逐字节一致）；文章与作品详情提供分享 / 复制链接 / 本地 SVG 二维码；小笺不进入搜索索引，也不提供分享根。
- 额外能力：`readingTime`（构建期按正文估算字数与阅读分钟，显示在文章详情）、`readingMode`（详情页沉浸阅读）。未声明 TOC / 字数统计 / 站点统计等额外能力。
- 删除的上游模块：本地 Admin Console（`/admin`、`/api/admin`、Svelte / CodeMirror / AWS S3 上传）与开发期脚本、草稿生成器（bits draft dialog）、`/checks` 路由、分类 / 标签筛选页、旧 `bits / memo / essay / archive` 内容集合映射；主题运行时不依赖本地后台；自身不发起远程请求，仅共享层按 0.6.1 契约有 GitHub 卡片 best-effort（构建期有总时限，失败降级浏览器抓取）、用户自行配置的 GoatCounter 与内容中的视频嵌入；不会打包 woff / ttf 字体。
- 与上游的差异：用 Astro 5 + 精简 Markdown 管线承载 Whono 视觉与样式；`bits / memo` 内容类型并入 Colophon 小笺 `/notes/`；`essay` 文章并入 `/posts/`。

## 本地开发

Node 22 / pnpm 11。

```bash
pnpm install
pnpm build     # node src/_colophon/build-multilingual.mjs
pnpm check     # astro check
```

演示站：<https://gakkilov3.github.io/colophon-whono/>。字体许可见 `OFL-LXGW-WenKai-Lite.txt`、`OFL-NotoSerifSC.txt`；上游 MIT 许可见 `LICENSE.upstream`。
