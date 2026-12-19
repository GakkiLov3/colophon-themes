# Starfolio for Colophon

现代开发者作品集 / 简历型主题，Colophon 0.6.5 适配版。上游为 [webrating/starfolio](https://github.com/webrating/starfolio)（MIT，Astro + React + Tailwind 4 + shadcn/ui）；本主题以 `themes/template` 的共享层 + Astro 5 + 原生 CSS 重建，不引入 React 岛与 Tailwind。

## 保留的视觉与能力

- 清爽的浅色 / 深色双主题（`localStorage["colophon.theme"]` + 跟随系统），圆角胶囊导航、柔和光晕 hero、渐变姓名、圆角项目卡片与 journal 列表。
- `themeColorHue`（默认 262 紫罗兰，number 0–360）驱动渐变、链接、hover 与强调色；小号文字的主色表面使用 `color-mix` 深色化（亮色）与浅色墨，保证可读对比度。
- 选项：`themeColorHue`、`postsPerPage`、`features.rss`、`features.katex`。
- 完整 Colophon 地板：文章 / 作品 / 小笺 / 标签 / 纯归档 / About / 搜索（顶栏 SearchBox + `/search/` + ⌘/Ctrl+K）/ 文章与作品分享 + 本地二维码 / GitHub 卡片 best-effort / 365 天小笺热力图 / 逐条译文 + `about.en.md` + 双语壳 / 内容卡片 / `Powered by Colophon` / KaTeX。
- 上游 `resume.tsx` 的个人资料与项目数据映射到 Colophon `profile.json`、`projects/*.md`、`site.json` 与主题选项；不保留独立简历弹窗、shadcn 交互岛与表单提交服务。

## 开发

```bash
pnpm install
pnpm build        # 经 src/_colophon/build-multilingual.mjs 构建全部语言
pnpm check        # astro check
```
