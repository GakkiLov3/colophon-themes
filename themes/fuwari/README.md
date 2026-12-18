# Colophon 主题 · Fuwari

这是 Colophon 的默认主题。[Fuwari](https://github.com/saicaca/fuwari)（MIT）的改造版：内容目录统一到 Colophon 的约定，其余视觉与交互保持原样。

- 项目与更新：[Colophon](https://github.com/GakkiLov3/colophon) · [Releases](https://github.com/GakkiLov3/colophon/releases)

## 内容放在哪

```
src/content/posts/*.md        文章    title, published, description, tags, cover
src/content/projects/*.md     作品    title, cover, link, description, order, start/end
src/content/notes/*.md        小笺    date（YYYY-MM-DD）与正文；扁平文件，不支持 tags
src/content/spec/about.md     关于页正文（缺失回退 profile.bio / tagline）
src/data/profile.json         个人    name, tagline, avatar, bio, email, social[]
src/data/site.json            站点设置与主题选项
public/uploads/**             上传图片
```

`cover` 和 `avatar` 可以是 `https://` 外链，也可以是以 `/` 开头的 `public/` 路径。字段名不要改——`.site.json` 里声明了它们，Colophon 按这份契约读写。

## 本地预览

```bash
pnpm install
pnpm dev        # http://localhost:4321
```

## 发布

仓库里已经带好 `.github/workflows/deploy.yml`，推到 `main` 就自动构建并部署到 GitHub Pages。

- 仓库名是 `<用户名>.github.io` → 站点在 `https://<用户名>.github.io/`
- 其他仓库名 → 站点在 `https://<用户名>.github.io/<仓库名>/`（workflow 会自动设置 `BASE_PATH`）

首次运行前，在仓库 Settings → Pages 里把 Source 设为 **GitHub Actions**。

## 目录

```
.site.json                   主题清单：构建命令、内容路径、可用选项
astro.config.mjs             site / base 由环境变量注入
src/config.ts                把 profile.json 映射成主题配置（不放内容）
src/data/profile.json        个人资料
src/content/                 文章、作品、小笺、关于页
.github/workflows/deploy.yml Actions → Pages
```

## 许可

主题代码沿用 Fuwari 的 MIT 许可（见 `LICENSE`）。你写的内容归你自己。
