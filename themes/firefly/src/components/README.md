# Firefly 组件目录（Colophon 适配版）

本目录只保留 Colophon 站点实际使用的组件；上游的评论、动态、相册、友链、书签导航、赞助、番剧 / 影视追踪、Live2D / Spine 及相关面板组件已删除。

- `common/`：图片、封面、图标、下拉面板、分页、悬浮按钮等基础组件。
- `controls/`：目录、返回顶部、沉浸阅读、明暗 / 显示设置等阅读控件。
- `features/`：类型机文字与本地背景播放器（不请求第三方；音乐播放器已随上游无关功能移除）。
- `layout/`：Navbar、侧栏、页脚、壁纸、文章卡片 / 列表、页头等页面框架。
- `pages/projects/`：项目卡片（显示本地化 `start`/`end` 时段与升序 `order`，正文链接到 `/projects/<slug>/`）。
- `widget/`：Profile、Tags、SiteStats、Calendar、SidebarTOC、Announcement、Advertisement 等侧栏组件。

页面路由位于 `src/pages/`；共享搜索、分享、GitHub 卡片、小笺、Markdown、头部与页脚署名位于 `src/_colophon/`（由 `colophon-themes/_shared` 同步）。

修改组件时请保持所有外链 `target="_blank"` 带 `rel="noopener noreferrer"`，并对中文 / 英文外壳使用当前构建语言的本地化 ARIA 与界面文案。
