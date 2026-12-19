# Starfolio for Colophon

极简开发者作品集 / 个人主页主题，Colophon 0.6.5 适配版，并在后续人工审核中按上游视觉**重新对齐**。上游为 [webrating/starfolio](https://github.com/webrating/starfolio)（MIT；Astro + React + Tailwind 4 + shadcn/ui，演示站 <https://astro-portfolio-template.stackrater.io/>）；本主题以 `themes/template` 的共享层 + Astro 5 + 原生 CSS + 原生 JS 重建，不引入 React 岛、Tailwind 或 shadcn 运行时。

## 保留的视觉与能力

- **与上游一致的单栏极简作品集**：居中的 `max-width` 阅读栏、Outfit + Geist Mono 可变字体（本地打包 woff2，中文回退系统字体）、shadcn 风格的 oklch 单色明暗配色、顶部淡点阵网格（微弱呼吸动画，`prefers-reduced-motion` 下静止）。
- **首屏与区块**：`Hi, I'm … / 你好，我是…` 大标题 + 圆头像 hero；About 简介与「更多关于我」；居中徽标 + 贯穿分割线的 `My Projects / Check out my latest work` 标题；双列项目卡片（16:10 封面、右上黑色胶囊「查看详情 / 访问网站」、编辑式标题行 + ↗、本地化起止时段、简介与标签 chips）；Latest writing 文章列表；Topics 标签；带点阵底纹与顶部居中徽标的 `Get in Touch / 保持联系` 联系卡片。
- **标志性悬浮 Dock**：底部居中的毛玻璃胶囊图标栏，含首页 / 文章 / 作品 / 小笺 / 归档 / 标签 / 关于 / 搜索、个人社交链接与主题切换，hover / focus 显示本地化 tooltip；移动端收起次要入口并保持单行可滚动。
- **页脚与底色**：简洁脚注导航、带间隔的内容计数（文章 / 作品 / 小笺）、语言切换、RSS、站点地图与 `Powered by Colophon`；不输出任何巨型装饰字或上游残留的 poster 区块。
- `themeColorHue`（默认 262 紫罗兰，number 0–360）驱动强调色、当前 Dock 图标、hover 链接、聚焦环、选区与标签描边；浅色 / 深色分别校准对比度。
- 选项：`themeColorHue`、`postsPerPage`、`features.rss`、`features.katex`。
- 完整 Colophon 地板：文章 / 作品 / 小笺（365 天热力图）/ 标签 / 纯双时间线归档 / About / 搜索（Dock 入口 + `/search/` + ⌘/Ctrl+K）/ 文章与作品分享 + 本地 SVG 二维码 / GitHub 卡片 best-effort / 逐条译文 + `about.en.md` + 双语外壳 / 内容卡片 / `Powered by Colophon` / KaTeX。
- 内容模型映射：上游 `resume` 中的个人资料、项目与文章分别落到 `profile.json`、`projects/*.md`、`posts/*.md` 与小笺；不保留独立简历弹窗、shadcn 交互岛与表单提交服务。

## 开发

```bash
pnpm install
pnpm build        # 经 src/_colophon/build-multilingual.mjs 构建全部语言
pnpm check        # astro check
```

字体文件位于 `src/assets/fonts/`（Outfit、Geist Mono，SIL Open Font License 1.1）；修改共享层后运行 `pnpm sync:kit:check` 与 `pnpm check:theme starfolio`。
