# Colophon · Gyoza

Gyoza 是 Colophon 的「可爱轻盈手作风」主题：圆形头像首屏、渐变高亮、胶囊悬浮导航、文章卡片、年份描边归档、手绘感签名与三态明暗切换。上游为 [lxchapu/astro-gyoza](https://github.com/lxchapu/astro-gyoza)（MIT），本目录是按 Colophon 主题契约（0.6.2 地板）适配后的版本。

## 保留的 Gyoza 气质

- 首屏圆形头像 + 渐变高亮名字 + 社交圆钮 + 下滚箭头
- 悬浮胶囊导航与当前页手绘图标、圆角搜索入口、移动抽屉
- 文章卡片悬浮淡入、阅读时间 / 字数、年份描边归档
- Gyoza 的 iconfont、shiki / markdown 排版样式与三态外观切换（浅色 / 跟随系统 / 深色）
- 作品卡片使用 Colophon 的 `cover` / `description` / `link` / `order` / `start` / `end`，列表卡片链接到作品详情

## Colophon 地板与改造

- 固定内容目录：`src/content/posts/*.md`、`src/content/projects/*.md`、`src/content/notes/*.md`、`src/content/spec/about.md`、`src/data/{profile,site}.json`；站点标题、头像、简介与社交来自 `profile.json`，不再使用 `src/config.json`。
- 主题选项：`themeColorHue`（0–360，默认 350）、`postsPerPage`、`features.rss`、`features.katex`；`.site.json#options` 声明并受 Core 白名单校验。
- 双语外壳（`zh_CN` / `en`）+ 逐条文章 / 作品译文 + `about.en.md`；主题色按当前 shell 计算为可见主色，不再在页面加载时随机取色。
- 小笺 `/notes/`：365 天热力图 + 月→日时间线，共享 `_shared/notes.ts` / `notes.css`，无独立小笺路由、标签或搜索收录。
- 归档 `/archive/` 为纯文章 + 作品双时间线（`#posts` / `#projects`），无分类筛选；分类内容模型移除。
- 作品 `/projects/` 与 `/projects/<slug>/` 完整 Markdown 正文 + 封面 + 本地化时段 + 安全外链；无 `projects` YAML 数据源。
- 共享 Markdown（Admonitions / GitHub 卡片 / Spoiler / 视频 / KaTeX / 任务框 / 图片真实尺寸 / 代码复制）、共享社交图标、共享搜索页 `/search/`、文章与作品详情共享分享（复制链接 + 本地 SVG 二维码）与 GitHub 卡片 best-effort 构建增强。
- 每页页脚内容卡片（`[data-content-card]`）、Powered by Colophon 署名、语言切换器、RSS / 站点地图链接。

## 已移除的上游模块

- 评论（Waline）、友链页面与 friends 内容集合、分类路由、赞助 / 打赏配置、随机壁纸 / 樱花等装饰脚本
- React / Framer Motion / Jotai / Swup / Pagefind / Waline / 图标弹窗等运行时依赖（交互改为零客户端框架的原生脚本；保留纯 CSS 动效并支持 `prefers-reduced-motion`）
- Pagefind 搜索（按 0.6.1 地板替换为共享搜索）、旧 `config.json`、旧 `friends` / `projects.yaml` 内容
- woff / ttf 字体回退：只打包 woff2 图标字体，不再携带 Atkinson woff 静态字体

## 开发与检查

```bash
pnpm install
pnpm dev
pnpm check
pnpm build   # 走 src/_colophon/build-multilingual.mjs；root 与子路径都由环境变量注入
```

主题共享层 `src/_colophon/` 来自 `colophon-themes/_shared/`，由 `scripts/sync-kit.mjs` 同步并通过 `pnpm sync:kit:check` 逐字节校验；`pnpm check:theme gyoza` 覆盖 root / `/demo/` 子路径、KaTeX 关闭与空小笺状态。
