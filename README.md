English | [中文](./README.zh-CN.md)

# Colophon Themes

> Official Astro theme repository for [Colophon](https://github.com/GakkiLov3/colophon).
> **Switch themes to change the look — never lose your content, links, or settings.**

Each theme lives in its own directory under `themes/` and is registered with one entry in [`themes.json`](./themes.json). Adding a theme needs zero code changes in the Colophon app.

- App: <https://colophonapp.pages.dev> · Main repo: <https://github.com/GakkiLov3/colophon> · [Releases](https://github.com/GakkiLov3/colophon/releases)
- Contract and contributor workflow: [THEMES.md](./THEMES.md) · [CONTRIBUTING.md](./CONTRIBUTING.md) · [AGENTS.md](./AGENTS.md)

## Included themes

| ID | Name | Style | Runtime | Shells | Live demo | Upstream (MIT) |
|---|---|---|---|---|---|---|
| `fuwari` | **Fuwari** | Sidebar cards for portfolios & essays | Astro 7 · pnpm · Node 22 | `zh_CN` `zh_TW` `en` `ko` | [Demo](https://gakkilov3.github.io/colophon-fuwari/) | [saicaca/fuwari](https://github.com/saicaca/fuwari) |
| `firefly` | **Firefly** | Feature flagship: card sidebar, project filters, word counts & richer reading settings | Astro 7 · pnpm · Node 22 (≥22.23.4) | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-firefly/) | [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) |
| `gyoza` | **Gyoza** | Light, cute hand-crafted blog: round-avatar hero, gradient highlights, post cards & year archive | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-gyoza/) | [lxchapu/astro-gyoza](https://github.com/lxchapu/astro-gyoza) |
| `whono` | **Whono** | Minimal two-column Chinese writing: serif typography, dot sidebar navigation, reading mode & handwritten notes | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-whono/) | [cxro/astro-whono](https://github.com/cxro/astro-whono) |
| `constructa` | **Constructa** | Constructivist portfolio: bold posters, six palettes and a printable work dossier | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-constructa/) | [MiraHikari/astro-constructivist](https://github.com/MiraHikari/astro-constructivist) |
| `starfolio` | **Starfolio** | Modern developer portfolio: résumé-style hero, selected projects and clean journal | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-starfolio/) | [webrating/starfolio](https://github.com/webrating/starfolio) |
| `misthaven` | **Misthaven** | Quiet minimal blog: misty whitespace, comfortable reading and restrained motion | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-misthaven/) | [CnBarrier404/astro-theme-misthaven](https://github.com/CnBarrier404/astro-theme-misthaven) |
| `zaggonaut` | **Zaggonaut** | Retro high-contrast personal site: thick borders, hard shadows, pixel-ish display type and marquee | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-zaggonaut/) | [RATIU5/zaggonaut](https://github.com/RATIU5/zaggonaut) |
| `multiterm` | **Multiterm** | Terminal monospace personal site: window-chrome hero, prompt cues, light paper and dark phosphor themes | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-multiterm/) | [Multiterm](https://github.com/stelcodes/multiterm-astro) |
| `sphere` | **Astro Sphere** | Bold hero, single-page narrative | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-sphere/) | [markhorn-dev/astro-sphere](https://github.com/markhorn-dev/astro-sphere) |
| `cactus` | **Astro Cactus** | Minimal single-column reading | Astro 7 · pnpm · Node 22 | `zh_CN` `en` | [Demo](https://gakkilov3.github.io/colophon-cactus/) | [chrismwilliams/astro-theme-cactus](https://github.com/chrismwilliams/astro-theme-cactus) |

`themes/template` is the minimal contract-compliant template for theme authors; it is **not** a user-selectable theme in `themes.json`. `colophon-demo`, `colophon-fuwari`, `colophon-firefly`, `colophon-gyoza`, `colophon-whono`, `colophon-constructa`, `colophon-starfolio`, `colophon-misthaven`, `colophon-zaggonaut`, `colophon-multiterm`, `colophon-cactus` and `colophon-sphere` are the live demos (same persona and content across all twelve, different themes; current Colophon release: 1.0.0). Fuwari stays as the lightweight classic while Firefly is the feature flagship, Gyoza the light hand-crafted option, Whono the minimal Chinese writing theme, Constructa the constructivist portfolio, Starfolio the developer portfolio, Misthaven the quiet minimal blog and Zaggonaut the retro high-contrast personal site.

## Layout

```text
themes.json       registry: id / name / description / descriptionEn / demo / dir / thumb
previews/         theme picker thumbnails
themes/<id>/      full Astro project + .site.json + starter content
themes/template/  minimal starting point + contract checker fixture
_shared/          single source for head / i18n / Markdown / notes / multilingual helpers
```

## How themes work

- **Create a site**: Colophon generates a repo from `colophon-template`, then commits all files from `themes/<id>/` in one commit (skipping `.github/`, `node_modules/`, `dist/`, `.astro/`, `.git/`).
- **Switch / update**: the target theme is copied in one commit; stale files from other themes are removed; posts, projects, notes, profile and `src/content/spec/*` are preserved; `site.json` is deep-merged with user values kept; older content directories are migrated byte-for-byte.
- **Build**: GitHub Actions reads `.site.json#build` (`packageManager`, `node`, `command`, `output`, `rewriteBase`), injects `SITE_URL` / `BASE_PATH`, builds with Astro and deploys to GitHub Pages.

## Contract in one screen

Every theme follows the same contract (details in [THEMES.md](./THEMES.md)):

- Fixed paths: flat `src/content/{posts,projects,notes}/*.md`, `src/content/spec/about.md`, `src/data/{profile,site}.json`.
- 12 required routes: `/`, `/posts/<slug>/`, `/projects/`, `/projects/<slug>/`, `/about/`, `/archive/`, `/tags/`, `/notes/`, `/404`, `/rss.xml`, `/robots.txt`, `/sitemap-index.xml`.
- Project detail is a floor capability for every theme: `/projects/<slug>/` renders the full Markdown body (text and multiple images interleaved) with the same Markdown pipeline as posts; list cards link to it and external links are preserved. `capabilities.provides` includes `projects.detail`.
- Footer credit is a floor capability: every page (including 404, notes and project details) shows `Powered by Colophon` linked to <https://colophonapp.pages.dev/> via `_shared/ColophonCredit.astro`; upstream `Powered by …` credits are replaced.
- `/notes/` is a floor capability for every theme: 365-day heatmap, click a populated day to jump to the month/day timeline, localized empty state, no tags; notes stay out of archive, RSS, tags and search.
- Shared 0.6.1 floors: in-site search for posts + projects via `_shared/search.ts` (localized, never notes/drafts/translations), share/copy-link/local-QR on post and project detail pages via `_shared/share.ts` + vendored `qrcode.js`, and best-effort build-time GitHub card data via `_shared/github-cards.mjs` (timeout/failure never blocks builds; runtime fallback preserved).
- `themes.json#demo` points to each theme's fixed demo site (Fuwari → `colophon-fuwari`, Firefly → `colophon-firefly`, Gyoza → `colophon-gyoza`, Whono → `colophon-whono`, Constructa → `colophon-constructa`, Starfolio → `colophon-starfolio`, Misthaven → `colophon-misthaven`, Zaggonaut → `colophon-zaggonaut`, Multiterm → `colophon-multiterm`, Sphere → `colophon-sphere`, Cactus → `colophon-cactus`); `colophon-demo` is a real-site acceptance demo whose theme may change, so it is not the target of any theme card.
- Multilingual shells and shared head / Markdown / analytics / social helpers come from `_shared/`; copy with `pnpm sync:kit` and never edit `src/_colophon/` by hand.
- Quality baseline: one `<h1>` per page, canonical / JSON-LD / OG / Twitter, URL allowlists, `zh_CN` + `en` UI strings, real image sizes + lazy loading.

## Local development

```bash
cd themes/fuwari          # or firefly, gyoza, sphere (npm), cactus, template
pnpm install && pnpm dev
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build
```

From the repo root after editing `_shared/` or a theme:

```bash
pnpm sync:kit:check
pnpm check:theme all
```

## Contributing & license

Read [CONTRIBUTING.md](./CONTRIBUTING.md) and [THEMES.md](./THEMES.md) before adding or changing a theme. Every non-template theme keeps two MIT files: `LICENSE` for the Colophon adaptation (`Copyright (c) 2026 Colophon contributors`) and `LICENSE.upstream` with `Upstream theme: <URL>`, the upstream copyright notice and the full MIT license text. Colophon copies the current theme's notices into each generated site's `THIRD_PARTY_NOTICES.md` and replaces them on theme switch / update; never drop upstream notices when adapting a theme.

## Theme capability catalog

`capabilities.json` is the single source for shared Floor and optional Extra capabilities, with bilingual names/descriptions; `themes.json` carries each theme's positioning label and capability keys. See [THEMES.md](./THEMES.md#主题能力目录069).
