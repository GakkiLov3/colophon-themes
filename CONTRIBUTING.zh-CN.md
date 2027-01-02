# 贡献指南与主题契约

欢迎给 Colophon 主题提 PR。完整主题契约见 [THEMES.md](./THEMES.md)，本文只讲贡献流程。

## 开始之前

- 每套主题位于 `themes/<id>/`，并在 `themes.json` 登记一行。
- `themes/template` 是最小合规起点与 CI 样例，**不要**加进面向用户的 `themes.json`。
- 共享实现只在 `_shared/`。不要手改各主题的 `src/_colophon/`；改 `_shared/` 后运行 `pnpm sync:kit`。
- 每套非模板主题保留两份 MIT 文件：`LICENSE`（`Copyright (c) 2026 Colophon contributors`，Colophon 适配主题许可）与 `LICENSE.upstream`（首行 `Upstream theme: https://github.com/<owner>/<repo>`，其后是上游版权声明与完整 MIT 许可全文）。`pnpm check:theme` 会校验两份文件；改造主题时不得删掉上游声明。

## 新增或修改主题

```bash
git clone https://github.com/GakkiLov3/colophon-themes
cd colophon-themes
pnpm install

# 方式一：从最小模板开始
cp -R themes/template themes/<id>

# 方式二：修改现有主题
cd themes/<id> && pnpm install && pnpm dev
```

1. **内容与路由**：保持 [THEMES.md](./THEMES.md) 的固定内容路径与 12 条必需路由；starter 必须含 `posts/hello-world.md`、`projects/sample-project.md`、`notes/*.md`、`spec/about.md`、`data/profile.json` 与 `data/site.json`。
2. **`.site.json`**：声明 `id`、`build`（`packageManager`、`node`、`command`、`output`、`rewriteBase`）、`content`、`postFields`、`projectFields`、`languages`、`options`、`routes` 与 `capabilities`（`catalog: 1`，`provides` 含 `notes`、`projects.detail`、`katex`）。用 pnpm 时 `package.json` 写 `"packageManager": "pnpm@<ver>"`；`astro.config.*` 读 `SITE_URL` 与 `BASE_PATH`。
3. **小笺是地板能力**：所有主题与模板必须实现 `/notes/`：365 天热力图、点击有内容的日期跳到月→日时间线、本地化空状态、无标签；使用 `_shared/notes.ts` 与 `_shared/notes.css`，不要复制逻辑。
4. **作品详情是地板能力**：所有主题与模板必须实现 `/projects/<slug>/`，用与文章相同的 Markdown 管线渲染作品完整正文（文字、多图自由穿插）；列表卡片链接到详情，保留外链，详情页有返回 `/projects/` 的链接。不得把作品缩水成一张封面加一句描述。
5. **页脚署名是地板能力**：每一页（含 404、小笺与作品详情）都必须通过 `_shared/ColophonCredit.astro` 输出 `Powered by Colophon`，链接到 <https://colophonapp.pages.dev/> 且带 `target="_blank"` 与 `rel="noopener noreferrer"`；移除上游 `Powered by …` 署名。
6. **头部、安全、多语言、图片**：遵循 [THEMES.md](./THEMES.md) 相应小节；所有用户可控 URL 走共享白名单；每页单一 `<h1>` 与完整 head；`zh_CN` / `en` 界面文案完整；每种声明语言构建独立外壳。
7. **能力必须可见**：`capabilities.provides` 与 `options[].requires` 表示用户在成品站上能看到设置生效，不是“主题读了字段”。黑白极简主题（如 Sphere）不得声明 `themeColorHue` / `themeColor`。

## 本地验证

```bash
# 仓库根目录
pnpm sync:kit:check
pnpm check:theme <id>        # 或 pnpm check:theme all

# 主题目录内分别验证根路径与子路径构建
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build

# 各主题已配置的检查
pnpm --filter ./themes/<id> exec astro check
cd themes/cactus && pnpm biome check
```

`check:theme` 在临时副本中注入 fixture 运行，不应污染工作树。推送前修完所有报错。

## 真站验收（新增或改动主题必做）

1. 在特性分支把新主题登记进 `themes.json`（`id`、`name`、`description`、`descriptionEn`、`demo`、`dir`、`thumb`），提 PR 等 `Theme Contract CI` 全绿后 **Squash Merge** 进 `main`（不直接推送 `main`）。
2. 在 <https://colophonapp.pages.dev/app/> 用该主题新建测试站并发布一次。
3. 逐条 `curl` 必需路由（`/`、`/posts/hello-world/`、`/projects/sample-project/`、`/about/`、`/archive/`、`/tags/`、`/projects/`、`/notes/`、`/404`、`/rss.xml`、`/robots.txt`、`/sitemap-index.xml`）、`og:image` 与页脚 `Powered by Colophon` 署名；确认以 `</html>` 收尾、单一 `<h1>`、作品详情渲染 Markdown 正文与图片、热力图日期可点击跳转、无 `/notes/tag/`。
4. 再用真实浏览器核对（桌面明暗、声明语言；若改了热力图再看窄屏）。

## Pull Request

- **禁止直接向 `main` 提交或推送**，禁止 force push 或改写历史。所有改动从 `main` 切短命分支（`feat/*`、`fix/*`、`chore/*`、`docs/*`、`revert/*`）→ 提 PR → 等待全部 `Theme Contract CI` 检查通过 → **Squash Merge**（合后自动删分支）；仓库工程约束见 [AGENTS.md](./AGENTS.md)。
- 推送前跑 `pnpm sync:kit:check`、`pnpm check:theme all`；只有 `_shared/` 变化时才需要 `pnpm sync:kit`。CI 会跑同样检查。PR 说明写清已执行的命令和真站链接（仅文档改动可说明不适用原因）。

## 许可

提交即表示你的改动按仓库 MIT 许可发布。每套非模板主题保留 Colophon 适配 `LICENSE` 与上游 `LICENSE.upstream`；Colophon 生成的用户站点会在根目录 `THIRD_PARTY_NOTICES.md` 携带当前主题的许可与上游声明。见 [LICENSE](./LICENSE)。
