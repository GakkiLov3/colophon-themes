# Firefly 配置说明（Colophon 适配版）

主题不再使用上游的独立站点配置；内容、站点资料与大部分行为都来自 Colophon 约定文件：

- `src/data/profile.json`：姓名、简介、头像、社交链接（社交链接经过共享安全检查）。
- `src/data/site.json`：站点标题、描述、语言、主题色相、Banner（`banner.src` / `banner.position`）、RSS、KaTeX、分页、菜单、页脚等；可配置项由 `.site.json#options` 白名单声明。
- `src/site.ts`：把上述数据解析为 `siteConfig` 可用的站点构建信息（语言、标题、菜单、Banner、主题色相等）。

## `src/config/` 保留模块

| 文件 | 作用 |
|---|---|
| `siteConfig.ts` | 从 `src/site.ts` 派生 Firefly 运行时站点配置（页面开关、分页、侧栏、阅读时间等） |
| `profileConfig.ts` | 从 `profile.json` 派生侧栏资料与社交图标 |
| `navBarConfig.ts` | 本地化导航入口（首页、文章、作品、小笺、归档、关于、标签等） |
| `sidebarConfig.ts` | Firefly 侧栏 / 移动底栏组件布局（profile、tags、stats、calendar、toc） |
| `backgroundWallpaper.ts` | Banner 壁纸与首页标语（取自站点资料，无独立上游标语） |
| `announcementConfig.ts` / `coverImageConfig.ts` / `effectsConfig.ts` / `expressiveCodeConfig.ts` / `fontConfig.ts` / `mermaidConfig.ts` / `plantumlConfig.ts` / `displaySettingsConfig.ts` | 保留的 Firefly 外观与阅读设置；不包含外部统计、远程音乐或评论 |

## 已删除的上游配置

`booknavConfig.ts`、`commentConfig.ts`、`dynamicConfig.ts`、`friendsConfig.ts`、`galleryConfig.ts`、`licenseConfig.ts`、`pioConfig.ts`、`sponsorConfig.ts`、`musicConfig.ts`、`analyticsConfig.ts`（上游统计 / 追踪配置）及其类型定义已随对应页面 / 组件移除，不再导出，也不提供隐藏开关。要改变站点数据请修改 `src/data/site.json` 或 `profile.json`，不要把上游模块配置重新加回主题。

## 校验与同步

在 `colophon-themes` 根目录运行 `pnpm sync:kit:check` 与 `pnpm check:theme firefly`；在主题目录运行 `pnpm check` 与 `pnpm build`。共享层 `src/_colophon/` 由 `scripts/sync-kit.mjs` 同步，不要直接编辑。
