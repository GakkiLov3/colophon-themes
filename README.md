# Colophon Themes

所有主题的源码。每套主题是一个目录，加一套主题就是加一个目录 + 在 `themes.json` 里登记一行。

```
themes.json          主题清单（id / 名称 / 演示站 / 目录）
themes/fuwari/       Astro 项目（统一内容目录 + .site.json）
themes/sphere/
```

约定（见 .site.json）：

- 内容只放在 `src/content/posts`、`src/content/projects`、`src/data/profile.json`
- `build.packageManager` / `node` / `command` / `output` 由主题自己声明
- 主题假定站点在域名根路径时，`build.rewriteBase: true`
- 不允许跨文件 `@apply`
