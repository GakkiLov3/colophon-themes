# Astro Cactus · Colophon theme

Colophon adaptation of [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) by Chris Williams (MIT).

- Minimal single-column blog built on Astro 7 with Tailwind CSS and Sätteri Markdown rendering.
- Implements the Colophon content contract (0.4+, used by current Colophon 0.5.3): flat `src/content/posts/*.md`, `src/content/projects/*.md`, `src/content/notes/*.md` (小笺, no tags), `src/content/spec/about.md` and `src/data/{profile,site}.json`.
- `/notes/` is a 53-week activity heatmap driven by `var(--color-accent)`, with clickable populated days jumping to the month/day grouped timeline. Empty state and navigation entry are localized.
- Shared head, i18n, Markdown, analytics, URL safety and notes helpers come from `src/_colophon/` (synced from `colophon-themes/_shared` via `pnpm sync:kit`). Do not edit copied files directly.
- Build: `pnpm install && SITE_URL=https://example.com BASE_PATH=/ pnpm build` (or `pnpm dev`). Check from the themes repo: `node scripts/check-theme.mjs cactus`.
- Styling/accessibility details: skip link, focus rings, color-scheme, reduced-motion support, form labels and Pagefind search stay in sync with the Colophon theme contract ([THEMES.md](https://github.com/GakkiLov3/colophon-themes/blob/main/THEMES.md)).

See the [Colophon repository](https://github.com/GakkiLov3/colophon) for the content model, deployment workflow and [release notes](https://github.com/GakkiLov3/colophon/releases). Keep the upstream MIT license notice.
