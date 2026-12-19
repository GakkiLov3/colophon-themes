# Constructa（Colophon 适配版）

构成主义 / 粗体海报风作品集主题，源自 [MiraHikari/astro-constructivist](https://github.com/MiraHikari/astro-constructivist)（MIT）。为 Colophon 重新以 Astro 5 + 原生 CSS 构建，不携带 React 岛，不打包 woff / ttf 字体（仅系统字体栈）。

## 保留的视觉与能力

- 奶油纸色 `#f2eadb` / 炭黑 `#121110` 的构成主义版画气质：超大 Impact 风展示字、红色圆形与倾斜黑块几何、黑底滚动 marquee、粗边卡片与偏移硬阴影、等宽编号索引。
- `themeColorHue`（默认 10 朱红；可用 220 蓝 / 145 绿 / 330 粉 / 24 橙 / 65 荧光黄绿）同时驱动主色按钮、marquee 符号、区块编号、下划线、链接强调与 hero 圆形；明暗模式均由同一色相生成。
- 作品 case file：`/projects/` 海报卡片列表、`/projects/<slug>/` 详情页左侧项目元信息（本地化时段、编号、外链）+ 完整 Markdown 正文、封面真实宽高、分享、返回；未设置封面的项目用编号版式占位。
- 动效：marquee 滚动、几何漂浮、卡片 hover 抬升、`IntersectionObserver` 章节显现（均为 CSS transition / animation，`prefers-reduced-motion` 下静止）；打印样式输出无 chrome 的可打印 dossier。
- **开屏动画**（忠实复刻上游 `SiteLoader`）：六块错位色板依序拼贴入场，顶部 masthead、状态行、色卡标记与底部「进入网站」跳过按钮；字体就绪（或 5s 兜底）后色板向中心合并、随后由右向左揭示页面。以 CSS + Web Animations API + 原生 JS 实现，不引 GSAP；支持跳过、`prefers-reduced-motion` 直接进入、7s fail-open、`beforeprint` / 页面恢复自动释放；无 JS 或首屏失败时正文直接可读，不遮内容。
- 明暗切换（`localStorage["colophon.theme"]` / 跟随系统，`◐` 按钮）、响应式 nav、⌘/Ctrl + K 聚焦搜索。
- 完整 Colophon 地板：`/notes/` 365 天热力图时间线（无搜索 / 分享）、纯双时间线 `/archive/`、共享搜索（顶栏 SearchBox + `/search/` 页，索引文章 + 作品，排除小笺 / 草稿）、文章 / 作品分享 + 本地 SVG 二维码、GitHub 卡片 best-effort、KaTeX、逐条译文与 About 译文、双语外壳、内容卡片、`Powered by Colophon`。
- `.site.json`：`themeColorHue`（默认 10）、`postsPerPage`、`features.rss`、`features.katex`；不声明阅读时间 / 字数统计 / 站点统计等额外能力。

## 与上游的差异

上游单文件 `cv.json` 的 profile / projects / 文案 / 导航 / SEO / 六套配色已拆分到 Colophon 固定内容模型：`profile.json`、`projects/*.md`、`site.json` 与 `menu` / 主题选项；不保留独立相册页（图片灯箱样式保留在正文 Markdown 能力中）。上游命令面板 / PosterStudio / PixelGlobe / 自定义光标等重型交互未移植；开屏 Loader 以纯原生实现保留，页脚不再输出巨型装饰字；Cmd+K 接入共享搜索地板。

## 开发

```bash
pnpm install
pnpm build      # node src/_colophon/build-multilingual.mjs
pnpm check      # astro check
```

共享层由 `colophon-themes/scripts/sync-kit.mjs` 同步到 `src/_colophon/`；修改 `_shared` 后运行 `pnpm sync:kit:check` 与 `pnpm check:theme constructa`。
