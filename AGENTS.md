# colophon-themes — 工程规范

> 只写**必须遵守的约束**；完整主题契约见 [THEMES.md](./THEMES.md)，贡献与真站验收步骤见 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md)（英文版 [CONTRIBUTING.md](./CONTRIBUTING.md)）。同一件事只写一处，不重复抄写契约细则。

## 1. 仓库边界与唯一事实源

- 本仓库维护 Colophon 全部官方 Astro 主题（`themes/<id>/`）、共享脚本与组件（`_shared/`）、能力目录（`capabilities.json`）与主题清单（`themes.json`）。
- `themes/template` 是最小契约起点与 CI 基准，**绝不加入 `themes.json`**。
- 共享实现只改 `_shared/`，改完必须跑 `pnpm sync:kit` 同步到全部主题，**禁止手改任意 `themes/<id>/src/_colophon/`**。
- 每套非模板主题必须同时保留 `LICENSE`（Colophon 适配 MIT）与 `LICENSE.upstream`（首行 `Upstream theme: https://github.com/<owner>/<repo>` + 上游版权与完整 MIT 全文），不得删改上游声明。

## 2. 分支与 PR 流程（铁律）

- **禁止直接向 `main` 提交或推送**（含新增主题、升级依赖、修改 `_shared/`、文档更新与常规回滚）。
- 所有改动均遵循轻量 GitHub Flow：从 `main` 切短命分支（`feat/*`、`fix/*`、`chore/*`、`docs/*`、`revert/*`）→ 本地门禁通过 → 推送分支并提 PR → 等待 12 路 `Theme Contract CI` 全绿 → **Squash Merge**（自动删除远程分支）。
- **禁止 force push 与改写 `main` 历史**；回退通过新增 `revert/*` 分支提 PR 完成。仅线上紧急事故回滚可在记录原因后使用管理员 bypass。
- 单个 PR 聚焦一类改动，不把无关大版本依赖升级混进同一 PR。

## 3. 代码、依赖与验证门禁

- 环境：Node 24 / pnpm 11；各主题独立维护各自的 `package.json` 与 `pnpm-lock.yaml`，升级依赖须同步刷新对应主题锁文件并保持 `dependencies` / `devDependencies` 分组不变。
- 语言约定：文档与注释中文（面向国际贡献者的 `README.md` / `CONTRIBUTING.md` 同步英文）；代码标识符与 commit message 英文。面向用户文案使用中性称呼，不写死特定职业或机构。
- 类型与检查红线：不得为让升级或检查通过而添加 `@ts-ignore` / `@ts-expect-error` / 宽泛 `any`、放松 `tsconfig.json` 严格选项、削弱 `scripts/check-theme.mjs` 断言或跳过测试。
- 卫生红线：不提交密钥、token 或本机个人绝对路径（如 `/Users/<name>`）。
- 提 PR 前必跑：

```bash
pnpm sync:kit:check
pnpm check:theme all
# 涉及 TypeScript / 源码改动时逐主题跑类型检查（如 astro check / type-check / biome check）
```

- 新增或实质改动主题合入 `main` 后，须按 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md#真站验收新增或改动主题必做) 在真实发布站点完成路由与浏览器验收。
