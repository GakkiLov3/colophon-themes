[English](./README.md) | 中文

# Colophon Themes

> [Colophon](https://github.com/GakkiLov3/colophon) 的官方 Astro 主题集合仓。
> **换主题只换外观，不换内容、不丢外链、不丢设置。**

每套主题是 `themes/` 下的一个独立目录，并在根目录 [`themes.json`](./themes.json) 里登记一行。新增主题时，Colophon 应用端不需要改任何代码即可识别。

- 应用：<https://colophonapp.pages.dev>（`/` 落地页，`/app/` 工作台）
- 主仓库：<https://github.com/GakkiLov3/colophon>
- 版本更新：[GitHub Releases](https://github.com/GakkiLov3/colophon/releases)
- 贡献与主题契约：[CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md) · [THEMES.md](./THEMES.md)

---

## 收录主题

| ID | 名称 | 风格 | 运行环境 | 语言外壳 | 主题选项（`.site.json`） | 演示站 | 上游项目（MIT） |
|---|---|---|---|---|---|---|---|
| `fuwari` | **Fuwari** | 侧栏卡片式，作品集 + 随笔 | Astro 5 · pnpm · Node 22 | `zh_CN` `zh_TW` `en` `ko`（多语言副本构建） | `themeColorHue` / `postsPerPage` / `features.rss` / `features.katex` / `banner.src` / `banner.position` | [Demo](https://gakkilov3.github.io/colophon-demo/) | [saicaca/fuwari](https://github.com/saicaca/fuwari) |
| `sphere` | **Astro Sphere** | 大标题首页，单页叙事感强 | Astro 4 · npm · Node 20 | `zh_CN` `en` | `postsPerPage` / `features.rss` / `features.katex` | [Demo](https://gakkilov3.github.io/colophon-sphere/) | [markhorn-dev/astro-sphere](https://github.com/markhorn-dev/astro-sphere) |
| `cactus` | **Astro Cactus** | 极简单栏，纯文字阅读优先 | Astro 7 · pnpm · Node 24 | `zh_CN` `en` | `themeColorHue` / `postsPerPage` / `features.rss` / `features.katex` | [Demo](https://gakkilov3.github.io/colophon-cactus/) | [chrismwilliams/astro-theme-cactus](https://github.com/chrismwilliams/astro-theme-cactus) |

---

## 仓库结构

```text
.
├── themes.json           # 主题注册表（id / name / description / demo / dir / thumb）
├── previews/             # 应用主题选择器缩略图（1720×1334）
│   ├── fuwari.png
│   ├── sphere.png
│   └── cactus.png
├── themes/
│   ├── fuwari/           # 完整 Astro 项目 + .site.json + 示例内容
│   ├── sphere/           # 完整 Astro 项目 + .site.json + 示例内容
│   ├── cactus/           # 完整 Astro 项目 + .site.json + 示例内容
│   └── template/         # 最小合规主题模板（不在面向用户的 themes.json 中）
├── README.md             # 英文主说明
├── README.zh-CN.md       # 中文说明
├── CONTRIBUTING.md       # 主题契约与贡献指南（英文）
└── CONTRIBUTING.zh-CN.md # 主题契约、接入步骤与验收清单（中文）
```

---

## 工作原理

主题不会被当成 npm 包引用，而是**复制**进用户自己的 GitHub 仓库：

1. **新建站点**：Colophon 先从骨架仓 `colophon-template` 生成含通用 `.github/workflows/deploy.yml` 的仓库，再把本仓库 `themes/<id>/` 的文件一次性提交进去（自动跳过 `.github/`、`node_modules/`、`dist/`、`.astro/`、`.git/`）。
2. **切换主题 / 更新主题文件**：Colophon 读取目标主题的 `.site.json`，在单次 commit 内完成：
   - 写入目标主题源码，清理其他已注册主题及历史遗留文件；
   - **原样保留**用户的文章、作品、个人资料与 `src/content/spec/*`；
   - 深合并 `src/data/site.json`（保留用户已有设置，只用新主题默认值补齐缺省键，并按新主题 `routes` 自动裁剪无效菜单项）；
   - 如果老站点的内容目录与新主题声明不同（例如早期 Sphere 的 `src/content/blog/`），自动按原始 git blob 逐字节搬迁到 `src/content/posts/`。
3. **自动构建**：用户仓库里的 GitHub Actions 读取 `.site.json#build` 声明的包管理器、Node 版本、构建命令与输出目录，注入 `SITE_URL` 和 `BASE_PATH`，必要时按 `rewriteBase` 重写站内根路径，最后部署到 GitHub Pages。

---

## 统一主题契约（速览）

自 Colophon v0.3.4 起，所有合入本仓库的主题均遵循统一契约（完整细则见 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md)）：

- **固定内容路径**：
  - `src/content/posts/*.md`（文章，扁平文件）
  - `src/content/projects/*.md`（作品，扁平文件）
  - `src/content/notes/*.md`（小笺，扁平文件：`date`、正文；不支持标签）
  - `src/content/spec/about.md`（关于页正文，缺失回退 `profile.bio || profile.tagline`）
  - `src/data/profile.json`（个人资料）
  - `src/data/site.json`（站点级设置与主题选项）
- **11 条统一路由**：`/`、`/posts/<slug>/`、`/projects/`、`/about/`、`/archive/`、`/tags/`、`/notes/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`（兼容旧路径如 `/blog/` 时提供带 `noindex` 的静态跳转页）。自 0.4 起小笺是所有主题的地板能力：最近一年活动热力图、点击日期格跳到当天条目的月 / 日聚合时间线、空状态、导航入口与内容卡片计数；不支持标签。
- **设置统一生效**：主题色相、分页数、RSS、站点语言、`robots` 开关、站点身份（logo / favicon / footer）、自定义菜单、站长验证与用户自接 GoatCounter 统计。
- **多语言外壳**：`.site.json#languages` 里的每种语言各构建一套外壳（默认语言在根路径，其余在 `/<code>/`）；访客在首屏前按浏览器语言自动进入对应外壳，页脚可手动切换。用户正文只有一份，不翻译。自 Colophon v0.3.5 起为硬要求，Cactus、Sphere 与模板均已纳入 0.4+ 地板契约。
- **演示站分工**：`colophon-demo` 是 Fuwari 产品演示 / 测试站；`colophon-cactus`、`colophon-sphere` 由当前 Colophon 主题与 starter 内容刷新，确保每套主题都有可访问的 `/notes/` 演示站（当前 Colophon 版本：0.5.3）。`colophon-fuwari` 等上游 snapshot 已归档，仅作历史 fork 保留，不再由 `themes.json` 链接。
- **质量与安全基线**：每页单一 `<h1>`、绝对 `canonical`、JSON-LD、Open Graph / Twitter Card 及默认分享图、`theme-color`、`zh_CN` + `en` 完整外壳文案、URL 协议白名单、正文与本地图片真实宽高 + `loading="lazy"`。

---

## 本地开发与预览

进入任意主题目录即可单独开发或构建：

```bash
# 例：预览 Fuwari（pnpm）
cd themes/fuwari
pnpm install
pnpm dev

# 分别验证根路径与项目子路径构建（模拟用户站与项目站）
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build
```

`sphere` 使用 `npm`（`npm install && npm run build`），`cactus` 使用 `pnpm`（`pnpm install && pnpm build`）。

---

## 贡献主题或修复问题

想接入一套新 Astro 主题或给现有主题提 PR，请先完整阅读 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md)，按其中的契约与验收清单完成本地双路径构建和真站验证。

---

## License

本仓库中的各套主题均基于对应上游开源项目改造，保留各自目录下的 `LICENSE`（均为 MIT License）。
