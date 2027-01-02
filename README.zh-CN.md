[English](./README.md) | 中文

# Colophon Themes

> [Colophon](https://github.com/GakkiLov3/colophon) 的官方 Astro 主题集合仓。
> **换主题只换外观，不换内容、不丢外链、不丢设置。**

每套主题是 `themes/` 下的独立目录，并在 [`themes.json`](./themes.json) 里登记一行；新增主题不需要改 Colophon 应用代码。

- 应用：<https://colophonapp.pages.dev> · 主仓库：<https://github.com/GakkiLov3/colophon> · [版本更新](https://github.com/GakkiLov3/colophon/releases)
- 主题契约与贡献流程：[THEMES.md](./THEMES.md) · [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md) · [AGENTS.md](./AGENTS.md)

## 收录主题

| ID | 名称 | 风格 | 运行环境 | 语言外壳 | 演示站 | 上游（MIT） |
|---|---|---|---|---|---|---|
| `fuwari` | **Fuwari** | 侧栏卡片，作品集 + 随笔 | Astro 7 · pnpm · Node 22 | `zh_CN` `zh_TW` `en` `ko` | [Demo](https://gakkilov3.github.io/colophon-fuwari/) | [saicaca/fuwari](https://github.com/saicaca/fuwari) |
| `firefly` | **Firefly** | 功能旗舰：卡片侧栏、项目筛选、字数统计与更丰富的阅读设置 | Astro 7 · pnpm · Node 22 (≥22.23.4) | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-firefly/) | [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) |
| `gyoza` | **Gyoza** | 可爱轻盈的手作风：圆形头像首屏、渐变高亮、文章卡片与年份归档 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-gyoza/) | [lxchapu/astro-gyoza](https://github.com/lxchapu/astro-gyoza) |
| `whono` | **Whono** | 中文极简双栏写作：衬线排印、圆点侧栏导航、阅读模式与手写感注释 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-whono/) | [cxro/astro-whono](https://github.com/cxro/astro-whono) |
| `constructa` | **Constructa** | 构成主义作品集：大胆海报、六套配色与可打印的作品档案 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-constructa/) | [MiraHikari/astro-constructivist](https://github.com/MiraHikari/astro-constructivist) |
| `starfolio` | **Starfolio** | 现代开发者作品集：简历式首屏、精选项目与清爽的文章列表 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-starfolio/) | [webrating/starfolio](https://github.com/webrating/starfolio) |
| `misthaven` | **Misthaven** | 安静极简博客：雾面留白、舒适阅读与克制的动效 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-misthaven/) | [CnBarrier404/astro-theme-misthaven](https://github.com/CnBarrier404/astro-theme-misthaven) |
| `zaggonaut` | **Zaggonaut** | 复古高对比个人站：粗描边、偏移硬阴影、像素感等宽标题与滚动 marquee | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-zaggonaut/) | [RATIU5/zaggonaut](https://github.com/RATIU5/zaggonaut) |
| `multiterm` | **Multiterm** | 终端等宽风格个人站：窗口标题栏 hero、提示符细节、浅色纸面与深色荧光终端主题 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-multiterm/) | [Multiterm](https://github.com/stelcodes/multiterm-astro) |
| `sphere` | **Astro Sphere** | 大标题首页，单页叙事 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-sphere/) | [markhorn-dev/astro-sphere](https://github.com/markhorn-dev/astro-sphere) |
| `cactus` | **Astro Cactus** | 极简单栏，阅读优先 | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-cactus/) | [chrismwilliams/astro-theme-cactus](https://github.com/chrismwilliams/astro-theme-cactus) |

`themes/template` 是给主题作者用的最小合规模板，**不在**面向用户的 `themes.json` 中。`colophon-demo`、`colophon-fuwari`、`colophon-firefly`、`colophon-gyoza`、`colophon-whono`、`colophon-constructa`、`colophon-starfolio`、`colophon-misthaven`、`colophon-zaggonaut`、`colophon-multiterm`、`colophon-cactus`、`colophon-sphere` 是官方演示站（十二站同一人物、同一份内容，仅主题不同；当前 Colophon 版本：1.0.0）。Fuwari 保留为轻量经典款，Firefly 是功能旗舰，Gyoza 是轻盈可爱的手作风，Whono 是中文极简双栏写作主题，Constructa 是构成主义作品集，Starfolio 是开发者作品集，Misthaven 是安静极简博客，Zaggonaut 是复古高对比个人站。

## 目录

```text
themes.json       主题注册表：id / name / description / descriptionEn / demo / dir / thumb
previews/         应用主题选择器缩略图
themes/<id>/      完整 Astro 项目 + .site.json + 示例内容
themes/template/  最小起点与契约检查样例
_shared/          head / i18n / Markdown / 小笺 / 多语言共享实现的唯一来源
```

## 工作原理

- **新建站点**：Colophon 从骨架仓 `colophon-template` 生成仓库，再把 `themes/<id>/` 的全部文件一次提交进去（跳过 `.github/`、`node_modules/`、`dist/`、`.astro/`、`.git/`）。
- **切换 / 更新主题**：目标主题文件在一次 commit 内复制进来，清理其他主题遗留文件；原样保留文章、作品、小笺、资料与 `src/content/spec/*`；深合并 `site.json` 并保留用户已有值；旧内容目录按原始 git blob 逐字节迁移。
- **构建**：用户仓库的 GitHub Actions 读取 `.site.json#build`（`packageManager`、`node`、`command`、`output`、`rewriteBase`），注入 `SITE_URL` / `BASE_PATH`，用 Astro 构建并部署到 GitHub Pages。

## 契约速览

每套主题都必须满足同一套契约（详情见 [THEMES.md](./THEMES.md)）：

- 固定路径：扁平 `src/content/{posts,projects,notes}/*.md`、`src/content/spec/about.md`、`src/data/{profile,site}.json`。
- 12 条必需路由：`/`、`/posts/<slug>/`、`/projects/`、`/projects/<slug>/`、`/about/`、`/archive/`、`/tags/`、`/notes/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`。
- 作品详情是所有主题的地板能力：`/projects/<slug>/` 用与文章相同的 Markdown 管线渲染完整正文（文字与多图自由穿插），列表卡片链接到详情并保留外链；`capabilities.provides` 必含 `projects.detail`。
- 页脚署名是地板能力：每一页（含 404、小笺与作品详情）通过 `_shared/ColophonCredit.astro` 显示 `Powered by Colophon` 并链接到 <https://colophonapp.pages.dev/>，替换上游旧的 `Powered by …` 署名。
- `/notes/` 是所有主题的地板能力：365 天热力图、点击有内容的日期跳到月→日时间线、本地化空状态、无标签；小笺不进归档、RSS、标签与搜索。
- 0.6.1 共享地板：通过 `_shared/search.ts` 提供文章 + 作品站内搜索（按语言、不含小笺 / 草稿 / 译文）；文章与作品详情通过 `_shared/share.ts` + 内置 `qrcode.js` 支持复制链接、原生分享与本地二维码；通过 `_shared/github-cards.mjs` 在构建期 best-effort 补全 GitHub 卡片数据（超时或失败绝不阻塞构建，保留运行时降级）。
- `themes.json#demo` 指向各主题固定的示例站（Fuwari → `colophon-fuwari`、Firefly → `colophon-firefly`、Gyoza → `colophon-gyoza`、Whono → `colophon-whono`、Constructa → `colophon-constructa`、Starfolio → `colophon-starfolio`、Misthaven → `colophon-misthaven`、Zaggonaut → `colophon-zaggonaut`、Multiterm → `colophon-multiterm`、Sphere → `colophon-sphere`、Cactus → `colophon-cactus`）；`colophon-demo` 是真实验收演示站，主题会变，不作为任何主题卡的跳转目标。
- 多语言外壳与 head / Markdown / analytics / social 共享实现来自 `_shared/`；用 `pnpm sync:kit` 同步，禁止手改 `src/_colophon/`。
- 质量基线：每页单一 `<h1>`、canonical / JSON-LD / OG / Twitter、URL 白名单、`zh_CN` + `en` 界面文案、本地图片真实宽高 + 懒加载。

## 本地开发

```bash
cd themes/fuwari          # 或 firefly、gyoza、sphere（npm）、cactus、template
pnpm install && pnpm dev
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build
```

修改 `_shared/` 或主题后，在仓库根目录：

```bash
pnpm sync:kit:check
pnpm check:theme all
```

## 贡献与许可

新增或修改主题前先读 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md) 与 [THEMES.md](./THEMES.md)。每套非模板主题保留两份 MIT 文件：`LICENSE` 是 Colophon 适配主题的许可（`Copyright (c) 2026 Colophon contributors`），`LICENSE.upstream` 含 `Upstream theme: <上游仓库 URL>`、上游版权声明与完整 MIT 许可全文。Colophon 生成用户站点时会把当前主题的声明写入仓库根 `THIRD_PARTY_NOTICES.md`，换主题 / 更新主题文件时同步替换；改造主题时不得删掉上游声明。

## 主题能力目录

`capabilities.json` 是共享地板能力与可选额外能力的唯一来源，提供中英双语名称与说明；`themes.json` 登记每套主题的定位标签与能力 key。详见 [THEMES.md](./THEMES.md#主题能力目录069)。
