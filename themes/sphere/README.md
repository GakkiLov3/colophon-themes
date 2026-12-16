# Astro Sphere · Colophon 0.4 theme

Colophon adaptation of [Astro Sphere](https://github.com/markhorn-dev/astro-sphere) by Mark Horn (MIT).

- Editorial single-color theme with large headline home page and long-form reading surfaces.
- Implements the Colophon 0.4 content contract: flat `src/content/posts/*.md`, `src/content/projects/*.md`, `src/content/notes/*.md` (小笺, no tags), `src/content/spec/about.md` and `src/data/{profile,site}.json`.
- `/notes/` renders a monochrome 53-week activity heatmap + clickable populated days jumping to day-grouped entries. All content is visible without JavaScript; animations and particle effects pause or disappear under `prefers-reduced-motion`.
- Shared head, i18n, Markdown, analytics, URL safety and notes helpers live under `src/_colophon/` and are copied from `colophon-themes/_shared` with `pnpm sync:kit`. Do not edit copied files directly.
- Build: `npm ci && SITE_URL=https://example.com BASE_PATH=/ npm run build` (or `npm run dev`). Check from the themes repo: `node scripts/check-theme.mjs sphere`.
- Styling/accessibility details: skip link, focus rings, color-scheme, labeled search/filter controls, reduced-motion and mobile drawer focus management follow `../../THEMES.md`.

See the Colophon repository for content/deployment details. Keep the upstream MIT license notice.
