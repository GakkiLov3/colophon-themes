# Contributing & Theme Contract

Thank you for improving Colophon themes. The full theme contract is in [THEMES.md](./THEMES.md); this file covers the workflow.

## Before you start

- A theme lives in `themes/<id>/` and is registered with one entry in `themes.json`.
- `themes/template` is the minimal contract-compliant starting point and CI fixture. **Never add it to `themes.json`** — it is not a user-selectable theme.
- Shared implementation lives only in `_shared/`. Never edit a theme's `src/_colophon/` by hand; change `_shared/` and run `pnpm sync:kit`.
- Every non-template theme keeps its own `LICENSE` (`Copyright (c) 2026 Colophon contributors`, MIT) and `LICENSE.upstream` (first line `Upstream theme: https://github.com/<owner>/<repo>`, then the upstream copyright notice and full MIT license text). `pnpm check:theme` enforces both; never remove upstream notices when adapting a theme.

## Add or update a theme

```bash
git clone https://github.com/GakkiLov3/colophon-themes
cd colophon-themes
pnpm install

# Option 1: start from the minimal template
cp -R themes/template themes/<id>

# Option 2: update an existing theme
cd themes/<id> && pnpm install && pnpm dev
```

1. **Content and routes**: keep the fixed content paths and 12 required routes from [THEMES.md](./THEMES.md). Starter content must include `posts/hello-world.md`, `projects/sample-project.md`, `notes/*.md`, `spec/about.md`, `data/profile.json` and `data/site.json`.
2. **`.site.json`**: declare `id`, `build` (`packageManager`, `node`, `command`, `output`, `rewriteBase`), `content`, `postFields`, `projectFields`, `languages`, `options` and `routes`, plus `capabilities` (`catalog: 1`, `provides` includes `notes`, `projects.detail` and `katex`). For pnpm, set `"packageManager": "pnpm@<ver>"` in `package.json`. Read `SITE_URL` and `BASE_PATH` in `astro.config.*`.
3. **Notes are floor capability**: every theme and the template must implement `/notes/` with the 365-day heatmap, clickable days jumping to the month/day timeline, localized empty state and no tags. Use `_shared/notes.ts` and `_shared/notes.css`; do not copy the logic.
4. **Project detail is floor capability**: every theme and the template must implement `/projects/<slug>/` and render the project's full Markdown body (text and images interleaved) with the same Markdown pipeline as posts; list cards link to the detail page, external links are preserved and the page links back to `/projects/`. Do not reduce projects to a single cover and description.
5. **Footer credit is floor capability**: every page (including 404, notes and project detail) must render `_shared/ColophonCredit.astro` so `Powered by Colophon` links to <https://colophonapp.pages.dev/> with `target="_blank"` and `rel="noopener noreferrer"`; remove upstream `Powered by …` credits.
6. **Head, security, i18n, images**: follow [THEMES.md](./THEMES.md#头部安全多语言与图片). All user-controlled URLs go through the shared allowlist helpers; every public page has one `<h1>` and full head metadata; `zh_CN` and `en` UI strings are complete; every declared language builds its own shell.
7. **Theme options must be visible**: `capabilities.provides` and `options[].requires` mean users can see the setting working, not just that the theme reads a field. Minimal monochrome themes such as Sphere must not declare `themeColorHue` / `themeColor`.

## Verify locally

```bash
# From the repository root
pnpm sync:kit:check
pnpm check:theme <id>        # or: pnpm check:theme all

# Root-path and sub-path builds (inside themes/<id>)
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build

# Per-theme checks where configured
pnpm --filter ./themes/<id> exec astro check
cd themes/cactus && pnpm biome check
```

`check:theme` runs in a temporary copy and injects fixtures; it must leave the working tree untouched. Fix all errors before pushing.

## Live verification (required for new or changed themes)

1. Add the registration row (`id`, `name`, `description`, `descriptionEn`, `demo`, `dir`, `thumb`) to `themes.json` on a feature branch, open a PR, wait for `Theme Contract CI` to pass, and Squash Merge into `main`.
2. Create a test site in <https://colophonapp.pages.dev/app/> with the theme and publish once.
3. `curl` every required route (`/`, `/posts/hello-world/`, `/projects/sample-project/`, `/about/`, `/archive/`, `/tags/`, `/projects/`, `/notes/`, `/404`, `/rss.xml`, `/robots.txt`, `/sitemap-index.xml`), `og:image` and the `Powered by Colophon` footer credit; confirm `</html>` ending, one `<h1>`, project detail renders its Markdown body and linked images, clickable heatmap days and no `/notes/tag/`.
4. Confirm the change in a real browser (desktop light/dark, declared languages, notes heatmap on a narrow viewport if touched).

## Pull requests

- Never commit or push directly to `main`, and never force-push or rewrite Git history. Branch off `main` (`feat/*`, `fix/*`, `chore/*`, `docs/*`, or `revert/*`), open a focused PR, wait for all `Theme Contract CI` checks to pass, and merge via **Squash Merge** (head branches are deleted automatically on merge). See [AGENTS.md](./AGENTS.md) for repo engineering constraints.
- Run `pnpm sync:kit:check` and `pnpm check:theme all` before pushing (run `pnpm sync:kit` whenever `_shared/` changed). CI runs the same checks. Include the commands you ran and either the live URLs or why a live check is not applicable (for example, docs-only changes).

## License

By contributing you agree your changes are released under the repository's MIT license. Each non-template theme keeps its Colophon adaptation `LICENSE` and upstream `LICENSE.upstream`; Colophon-generated sites carry the current theme's notices in `THIRD_PARTY_NOTICES.md`. See [LICENSE](./LICENSE).
