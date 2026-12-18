English | [中文](./README.zh-CN.md)

# Colophon Themes

> Official Astro theme repository for [Colophon](https://github.com/GakkiLov3/colophon).
> **Switch themes to change the look—never lose your content, links, or settings.**

Each theme lives in its own directory under `themes/` and is registered with a single entry in [`themes.json`](./themes.json). Adding a new theme requires zero code changes in the Colophon app.

- App: <https://colophonapp.pages.dev> (`/` landing page, `/app/` Studio)
- Main repository: <https://github.com/GakkiLov3/colophon>
- Releases: <https://github.com/GakkiLov3/colophon/releases>
- Contributing & theme contract: [CONTRIBUTING.md](./CONTRIBUTING.md) · [THEMES.md](./THEMES.md)

---

## Included Themes

| ID | Name | Style | Runtime | Shell Languages | Theme Options (`.site.json`) | Live Demo | Upstream (MIT) |
|---|---|---|---|---|---|---|---|
| `fuwari` | **Fuwari** | Sidebar card layout for portfolios & essays | Astro 5 · pnpm · Node 22 | `zh_CN` `zh_TW` `en` `ko` (multilingual build) | `themeColorHue` / `postsPerPage` / `features.rss` / `features.katex` / `banner.src` / `banner.position` | [Demo](https://gakkilov3.github.io/colophon-demo/) | [saicaca/fuwari](https://github.com/saicaca/fuwari) |
| `sphere` | **Astro Sphere** | Bold hero headline with single-page narrative flow | Astro 4 · npm · Node 20 | `zh_CN` `en` | `postsPerPage` / `features.rss` / `features.katex` | [Demo](https://gakkilov3.github.io/colophon-sphere/) | [markhorn-dev/astro-sphere](https://github.com/markhorn-dev/astro-sphere) |
| `cactus` | **Astro Cactus** | Minimal single column built for reading | Astro 7 · pnpm · Node 24 | `zh_CN` `en` | `themeColorHue` / `postsPerPage` / `features.rss` / `features.katex` | [Demo](https://gakkilov3.github.io/colophon-cactus/) | [chrismwilliams/astro-theme-cactus](https://github.com/chrismwilliams/astro-theme-cactus) |

---

## Repository Layout

```text
.
├── themes.json          # Theme registry (id / name / description / demo / dir / thumb)
├── previews/            # Theme picker thumbnails (1720×1334)
│   ├── fuwari.png
│   ├── sphere.png
│   └── cactus.png
├── themes/
│   ├── fuwari/          # Full Astro project + .site.json + starter content
│   ├── sphere/          # Full Astro project + .site.json + starter content
│   ├── cactus/          # Full Astro project + .site.json + starter content
│   └── template/        # Minimal contract-compliant template (not a user-selectable theme)
├── README.md            # English overview
├── README.zh-CN.md      # 中文说明
├── CONTRIBUTING.md      # Theme contract, onboarding workflow & checklist (EN)
└── CONTRIBUTING.zh-CN.md
```

---

## How It Works

Themes are **copied** into each user's GitHub repository rather than installed as npm packages:

1. **Create a site**: Colophon generates a repository from the `colophon-template` skeleton (containing the shared `.github/workflows/deploy.yml`), then commits all files from `themes/<id>/` in one commit (skipping `.github/`, `node_modules/`, `dist/`, `.astro/`, and `.git/`).
2. **Switch or update a theme**: Colophon reads the target theme's `.site.json` and applies everything in a single commit:
   - Writes the target theme's source files and removes stale files belonging to other registered themes or deprecated paths;
   - **Preserves** the user's posts, projects, profile, and `src/content/spec/*` verbatim;
   - Deep-merges `src/data/site.json` (retaining existing user values, filling only missing defaults, and pruning custom menu items against the target theme's `routes`);
   - If a legacy site stores content in an older directory (such as early Sphere sites using `src/content/blog/`), migrates the raw git blobs byte-for-byte into `src/content/posts/`.
3. **Automated build**: GitHub Actions inside the user's repository reads `packageManager`, `node`, `command`, and `output` from `.site.json#build`, injects `SITE_URL` and `BASE_PATH`, rewrites root-absolute URLs when `rewriteBase: true`, and deploys to GitHub Pages.

---

## Unified Theme Contract (Summary)

Since Colophon v0.3.4, every theme in this repository follows one shared contract (see [CONTRIBUTING.md](./CONTRIBUTING.md) for the full specification):

- **Fixed content paths**:
  - `src/content/posts/*.md` (flat Markdown posts)
  - `src/content/projects/*.md` (flat Markdown projects)
  - `src/content/notes/*.md` (flat Markdown notes: `date`, body; no tags)
  - `src/content/spec/about.md` (About page body; falls back to `profile.bio || profile.tagline` when missing)
  - `src/data/profile.json` (author profile)
  - `src/data/site.json` (site-level settings & theme options)
- **11 required routes**: `/`, `/posts/<slug>/`, `/projects/`, `/about/`, `/archive/`, `/tags/`, `/notes/`, `/404`, `/rss.xml`, `/robots.txt`, and `/sitemap-index.xml` (legacy routes such as `/blog/` redirect via static `noindex` pages). Notes are a floor capability for every theme since 0.4: year activity heatmap, click-to-jump month/day timeline, empty state, nav entry, content-card counts, and no tags.
- **Consistent settings**: accent hue, pagination size, RSS toggle, site language, `robots` switch, site identity (`logo` / `favicon` / `footer`), custom navigation menu, search-engine verification metas, and self-hosted/personal GoatCounter analytics.
- **Multilingual shells**: every language in `.site.json#languages` is built as its own shell (default language at the root, others under `/<code>/`); visitors are routed by browser language before first paint and can switch manually in the footer. User content stays in one language. Required from Colophon v0.3.5; Cactus, Sphere and the starter template are fully covered by the 0.4+ floor contract.
- **Demo sites**: `colophon-demo` is the Fuwari product demo / testing site; `colophon-cactus` and `colophon-sphere` are refreshed from the current Colophon themes with starter content so every theme has a live `/notes/` demo (current Colophon release: 0.5.3). Upstream snapshots such as `colophon-fuwari` are archived historical forks and are not linked from `themes.json`.
- **Quality & security baseline**: single `<h1>` per page, absolute `canonical`, JSON-LD, Open Graph / Twitter Card with a real default share image, `theme-color`, full `zh_CN` + `en` shell translations, URL protocol allowlists, and real `width`/`height` + `loading="lazy"` on local images.

---

## Local Development & Preview

Enter any theme directory to run or build it standalone:

```bash
# Example: preview Fuwari (pnpm)
cd themes/fuwari
pnpm install
pnpm dev

# Verify both root-path and project-subpath builds
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build
```

`sphere` uses `npm` (`npm install && npm run build`), and `cactus` uses `pnpm` (`pnpm install && pnpm build`).

---

## Contributing

To add a new Astro theme or fix an existing one, read [CONTRIBUTING.md](./CONTRIBUTING.md) and complete both the local dual-path build checks and the live-site verification checklist before opening a PR.

---

## License

Each theme in this repository is adapted from its respective upstream open-source project and retains its own `LICENSE` file (all MIT License).
