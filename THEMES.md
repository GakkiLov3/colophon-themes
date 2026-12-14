# Colophon 主题契约（0.3.5）

本文件是主题作者的最短路径：**能做什么、必须做什么、怎么自检**。
完整字段说明见 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md) / [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 两层边界

### 地板（应用无条件依赖，所有主题必须提供）

- 内容路径：`src/content/posts/*.md`、`src/content/projects/*.md`、`src/content/spec/about.md`、`src/data/profile.json`、`src/data/site.json`
- 路由：`/`、`/posts/<slug>/`、`/projects/`、`/about/`、`/archive/`、`/tags/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`
- `/archive/` 同时输出**文章**与**作品**两类时间线（`data-timeline="posts"` / `data-timeline="projects"`）
- 头部：绝对 `canonical`、单条 JSON-LD、OG / Twitter、`og:image`（默认分享图必须真实存在）、`theme-color`、站长验证码
- 多语言外壳：`.site.json#languages` 的每种语言都构建；默认语言在 `/`，其它在 `/<code>/`；首屏按浏览器语言跳转（默认语言页）、页脚切换器、`hreflang`、**404 不重定向**
- 通用 Markdown：Admonitions（`:::note` 等 + `> [!NOTE]`）、GitHub 卡片 `::github{repo="..."}`、Spoiler `:spoiler[...]`、`::video{src="..."}`（YouTube / Bilibili 响应式 16:9，无法识别降级为链接卡片）
- 代码高亮与复制按钮
- 社交链接：`profile.social` 非空时在首页 / 关于 / 页脚至少一处可见；共享 SVG 图标；微信 = 图标 + 微信号纯文本（不生成 `<a>`）；未知平台用通用链接图标
- 图片：正文图片 `loading="lazy"` + `decoding="async"`，本地 `public/` 图片补真实宽高，不改写 `src`
- 站点级设置：`lang`、`analytics.id`、`identity`、`menu`、`verification`、`features.robots`
- `zh_CN` 与 `en` 界面文案完整；共享实现来自 `src/_colophon/`（与仓库 `_shared/` 逐字节一致）

### 天花板（平台允许但不要求，必须通过 `capabilities` 声明）

`search`、`archive`、`tags`、`pagination`、`toc`、`readingTime`、`projects.detail`、`comments`、`notes`、`jsonld`、`shareImage`、`katex`、`themeColor`

`.site.json`：

```jsonc
"capabilities": {
  "catalog": 1,
  "provides": ["archive", "tags", "search", "pagination", "jsonld", "shareImage"]
}
```

选项通过 `requires` 声明依赖能力：

```jsonc
{ "key": "postsPerPage", "label": "每页文章数", "type": "number", "default": 8, "requires": "pagination" }
```

主题未声明提供的能力，应用**不显示**对应选项（不是置灰）。新能力进入目录时 `catalog` 版本 +1，老主题无需改动。

## 允许的差异

配色、字体、字号、间距、圆角、卡片形态、明暗细节、首页排布、搜索交互形态、阅读时间 / 目录 / 置顶 / 上下篇 / 评论位。
**不允许差异**：路径、必需路由、设置项行为、头部标签、语言覆盖、多语言外壳构建与切换、通用 Markdown 的渲染结果。

## 共享实现

仓库根 `_shared/` 是唯一来源：

| 文件 | 职责 |
|---|---|
| `head.ts` + `Head.astro` | canonical / OG / JSON-LD / theme-color / 验证码 / hreflang / 首屏语言跳转 |
| `i18n.ts` | `CORE_DICT` 字典骨架 + `createI18n()`；主题只补自己的键 |
| `robots.ts` | robots 策略与响应（读 `features.robots`） |
| `analytics.astro` | GoatCounter 脚本与阅读数 |
| `social.ts` + `SocialLinks.astro` | 社交平台识别、统一内联 SVG、微信纯文本 |
| `multilingual.ts` + `LanguageSwitcher.astro` | `languagePath`、语言列表、页脚切换器 |
| `markdown.ts` + `markdown.css` | Admonitions / GitHub 卡片 / Spoiler / `::video` 插件与样式（支持 remark 与 Satteri） |
| `images.ts` | Markdown 图片尺寸 + lazy（rehype 与 Satteri 两种形态） |
| `build-multilingual.mjs` | 多语言构建脚本（根路径与子路径、base 幂等、pagefind 可选） |

新增 / 修改共享实现后运行 `pnpm sync:kit`，它会把 `_shared/*` 逐字节同步到每套主题的 `src/_colophon/`。CI 用 `pnpm sync:kit:check` 断言零漂移。

## 检查器

```bash
pnpm sync:kit
pnpm check:theme fuwari
pnpm check:theme cactus
pnpm check:theme sphere
pnpm check:theme template
# 或一次全部
pnpm check:theme all
```

检查器会：

1. 校验 `.site.json` 字段、`routes` / `languages` / `options` / `capabilities` 一致
2. 校验必需页面文件存在（缺 `/archive/` 直接报错并指出文件）
3. 校验 `src/_colophon` 与 `_shared` 逐字节一致
4. 校验 `zh_CN`、`en` i18n 键覆盖
5. 校验关于页读取 `src/content/spec/about.md`
6. 注入临时 fixture 后分别在根路径 `/` 与子路径 `/demo/` 构建，检查 head（canonical / JSON-LD / og:image / theme-color / `h1=1` / `</html>` 收尾）
7. 校验每种声明语言都有产物、页脚切换链接不重复 base、404 无语言重定向
8. 校验通用 Markdown 四类扩展与共享样式均出现在构建产物
9. 校验微信 / Steam / 未知平台社交链接，以及归档包含文章 + 作品两类时间线

fixture 与社交测试数据在 `finally` 中恢复，不会污染主题源码。

## 从零开始新主题

1. 复制 `themes/template`（或在 GitHub 用 `colophon-theme-template` 仓库）到 `themes/<id>/`
2. 修改 `.site.json#id/name/demo` 与视觉，保留内容契约与 `src/_colophon`
3. 运行 `pnpm sync:kit && pnpm check:theme <id>`
4. 在 `themes.json` 加一行（`id` / `name` / `description` / `demo` / `dir` / `thumb`），推送 `main`
5. 在应用里新建站点 → 发布 → 按验收清单逐条 `curl` 与浏览器验证
