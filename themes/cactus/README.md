# Astro Cactus · Colophon 0.4 theme

Colophon adaptation of [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) by Chris Williams (MIT).

- Minimal single-column blog built on Astro 7 with Tailwind CSS and Sätteri Markdown rendering.
- Implements the Colophon 0.4 content contract: flat `src/content/posts/*.md`, `src/content/projects/*.md`, `src/content/notes/*.md` (小笺, no tags), `src/content/spec/about.md` and `src/data/{profile,site}.json`.
- `/notes/` is a 53-week activity heatmap driven by `var(--color-accent)`, with clickable populated days jumping to the month/day grouped timeline. Empty state and navigation entry are localized.
- Shared head, i18n, Markdown, analytics, URL safety and notes helpers come from `src/_colophon/` (synced from `colophon-themes/_shared` via `pnpm sync:kit`). Do not edit copied files directly.
- Build: `pnpm install && SITE_URL=https://example.com BASE_PATH=/ pnpm build` (or `pnpm dev`). Check from the themes repo: `node scripts/check-theme.mjs cactus`.
- Styling/accessibility details: skip link, focus rings, color-scheme, reduced-motion support, form labels and Pagefind search stay in sync with the Colophon theme contract (`../../THEMES.md`).

See the Colophon repository for the content model, deployment workflow and 0.4.x release notes. Keep the upstream MIT license notice.
