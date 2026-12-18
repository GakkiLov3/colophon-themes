# colophon-theme-template

Colophon 的最小合规主题模板：可作为 `colophon-themes/themes/<id>/` 的起点，也是独立模板仓 `GakkiLov3/colophon-theme-template` 的正文。

## 包含什么

- 必需路由（11 条）：`/`、`/posts/<slug>/`、`/projects/`、`/about/`、`/archive/`、`/tags/`、`/notes/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`
- 小笺（0.4 地板能力，无标签）：`src/content/notes/*.md` 扁平文件（`date`、正文），自带一条 starter 小笺；最近一年 53 周活动热力图（主题色、0–4 级）与点击日期格跳到当天条目的月 / 日聚合时间线、本地化空状态、默认导航「小笺」入口与内容卡片 SSR 计数；小笺不进归档 / RSS / 标签 / 搜索
- 共享实现：`src/_colophon/`（由 `colophon-themes/_shared` 通过 `pnpm sync:kit` 同步，不要手改；含 `notes.ts` / `notes.css`）
- 多语言外壳：`zh_CN` 默认 + `/en/`，共享首屏语言跳转、页脚切换器与 `hreflang`
- 通用 Markdown：Admonitions / GitHub 卡片 / Spoiler / `::video`
- 归档双时间线（文章 + 作品）、共享社交图标（微信纯文本）
- 设置：`themeColorHue`、`postsPerPage`、`features.rss`、`features.katex`，以及站点级 `lang` / `identity` / `menu` / `analytics` / `verification` / `robots`

## 作为新主题起点

```bash
cp -R themes/template themes/<id>
# 修改 .site.json#id/name/demo 与视觉
cd .. && pnpm sync:kit && pnpm check:theme <id>
```

然后在 `colophon-themes/themes.json` 增加一行即可出现在应用主题列表。契约总表见 [THEMES.md](https://github.com/GakkiLov3/colophon-themes/blob/main/THEMES.md)；项目与版本见 [Colophon](https://github.com/GakkiLov3/colophon) 与 [Releases](https://github.com/GakkiLov3/colophon/releases)。
