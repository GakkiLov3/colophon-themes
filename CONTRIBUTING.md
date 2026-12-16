English | [中文](./CONTRIBUTING.zh-CN.md)

# Contributing & Theme Contract

Thank you for contributing a new theme or fixing an existing one in `colophon-themes`.

Colophon's core promise is simple: **switching themes changes only the look—never the content, never the URLs, never the user's settings.**
Every theme merged into this repository must satisfy the unified contract below so any site can switch freely between themes without broken builds, lost posts, or dead links.

---

## Table of Contents

1. [Principles & Boundaries](#1-principles--boundaries)
2. [Directory Structure & Starter Content](#2-directory-structure--starter-content)
3. [Content Contract (Immutable)](#3-content-contract-immutable)
4. [`.site.json` & Settings Architecture](#4-sitejson--settings-architecture)
5. [Required Routes & Astro Configuration](#5-required-routes--astro-configuration)
6. [`<head>` SEO & Security Baseline](#6-head-seo--security-baseline)
7. [Internationalization (i18n), Multilingual Shells & Images](#7-internationalization-i18n-multilingual-shells--images)
8. [Onboarding Workflow & Verification Checklist](#8-onboarding-workflow--verification-checklist)
9. [Commit & PR Guidelines](#9-commit--pr-guidelines)

---

## 1. Principles & Boundaries

### Where themes are free to differ (visual identity & extras)

- Color palette, typography, spacing, border radius, card vs. single-column layout, light/dark styling
- Homepage composition and visual hierarchy
- Search UX (Pagefind, Fuse.js, etc.)
- Optional enhancements: reading time, table of contents (TOC), pinned posts, prev/next links, project detail pages, etc.

### Where themes must NOT differ (hard contract)

- Content directory paths and frontmatter contract fields
- The 11 required routes and their core behavior (including `/notes/`; notes have no tags)
- Behavior of site-level settings and declared theme options
- KaTeX math rendering (`features.katex` default `true`) and shared code highlighting / copy button (required floor, not optional)
- `<head>` SEO / social metadata and URL protocol allowlists
- Complete shell translations covering at least `zh_CN` and `en`
- Multilingual visitor-language shells for every declared language (Section 7.1)

---

## 2. Directory Structure & Starter Content

When adding `themes/<id>/`:

1. Use lowercase letters, digits, and hyphens for `<id>` (e.g., `fuwari`, `sphere`, `cactus`). It must match the `id` in both `themes/<id>/.site.json` and root `themes.json`.
2. Keep the upstream `LICENSE` file intact (only permissive open-source licenses such as MIT, Apache-2.0, or BSD are accepted).
3. Do **not** include `.github/`, `node_modules/`, `dist/`, or `.astro/` inside `themes/<id>/` (they are ignored when copying into user repos and must not be committed).
4. Include clean, buildable starter content with **no** leftover upstream author names, `localhost` URLs, or placeholder demo articles:
   - `src/content/posts/hello-world.md`
   - `src/content/projects/sample-project.md`
   - `src/content/notes/*.md` (at least one starter note)
   - `src/content/spec/about.md`
   - `src/data/profile.json`
   - `src/data/site.json`
5. Add a preview thumbnail at `previews/<id>.png`: recommended size `1720×1334`, captured in the theme's default appearance with starter content, **`localStorage.clear()` run beforehand**, and no personal data.
6. Avoid cross-file Tailwind `@apply` rules to keep CSS builds reliable across environments.

---

## 3. Content Contract (Immutable)

Colophon Studio reads and writes only the content locations and fields below. Every theme's Content Collection schema must accept them cleanly:

| Path | Contract Fields / Format | Schema & Compatibility Rules |
|---|---|---|
| `src/content/posts/*.md` | `title`, `published`, `description`, `tags`, `cover` | **Flat `*.md` files only**—no `<slug>/index.md`. Schema must accept empty strings, unquoted `YYYY-MM-DD` dates, and trim/drop empty items in `tags`. |
| `src/content/projects/*.md` | `title`, `cover`, `link`, `description`, `order`; optional `start` / `end` (`YYYY-MM`, `end: present` = ongoing) | **Flat `*.md` files only**. Accept optional `start`/`end` without breaking older projects that omit them. Do **not** require non-contract fields such as `published`, `tags`, or `repoUrl`. |
| `src/content/notes/*.md` | `date` (`YYYY-MM-DD`), Markdown body | **Flat `*.md` files only**; `date` accepts quoted / unquoted / YAML Date; **no `tags`** (legacy tags frontmatter is ignored); do **not** require title, description, cover, or tags. Slug is `YYYYMMDD-HHmm` (collision suffix `-2`) and does not change when editing the date; sort by `date` desc, then slug desc. |
| `src/content/spec/about.md` | About page Markdown body | Must accept empty frontmatter (`---\n---`). If missing or empty, fall back to `profile.bio \|\| profile.tagline` without failing the build. |
| `src/data/profile.json` | `name`, `tagline`, `avatar`, `bio`, `email`, `social[{name,url}]` | Homepage, About fallback, footer, RSS, and JSON-LD must all read from this file—never hardcode an upstream author. |
| `src/data/site.json` | Site-level settings + theme options | Ship sensible defaults; still guard against missing nested keys when reading, as older sites switching in may omit newer keys. |

Additional rules:

- Any theme-specific extra frontmatter fields (such as `draft`, `pinned`, `repoUrl`, `category`) must be **optional with defaults**.
- Never fail a build on inputs that only trigger a warning in Colophon's `validate()` (e.g., titles longer than 120 characters, empty description, no tags, no cover image).
- When switching themes, Colophon preserves existing posts and `src/content/spec/*` byte-for-byte, and deep-merges `src/data/site.json` (keeping existing user values including `false`, `0`, `""`, and arrays while filling missing defaults). Never assume `site.json` matches the starter file verbatim.

---

## 4. `.site.json` & Settings Architecture

Every theme root must include a `.site.json` manifest consumed by Colophon Studio and GitHub Actions.

### 4.1 `.site.json` Schema

```json
{
  "id": "my-theme",
  "name": "My Theme",
  "demo": "https://gakkilov3.github.io/colophon-my-theme/",
  "build": {
    "packageManager": "pnpm",
    "node": "22",
    "command": "pnpm build",
    "output": "dist",
    "rewriteBase": true
  },
  "content": {
    "posts": "src/content/posts",
    "projects": "src/content/projects",
    "profile": "src/data/profile.json",
    "notes": "src/content/notes"
  },
  "postFields": ["title", "published", "description", "tags", "cover"],
  "projectFields": ["title", "cover", "link", "description", "order", "start", "end"],
  "languages": ["zh_CN", "en"],
  "options": [
    {
      "key": "themeColorHue",
      "label": "主题色",
      "labelEn": "Accent colour",
      "type": "number",
      "default": 250,
      "min": 0,
      "max": 360,
      "group": "look"
    },
    {
      "key": "postsPerPage",
      "label": "每页文章数",
      "labelEn": "Posts per page",
      "type": "number",
      "default": 8,
      "min": 1,
      "max": 50,
      "group": "content"
    },
    {
      "key": "features.rss",
      "label": "RSS 订阅",
      "labelEn": "RSS feed",
      "type": "boolean",
      "default": true,
      "group": "features"
    },
    {
      "key": "features.katex",
      "label": "KaTeX 公式",
      "labelEn": "KaTeX math",
      "type": "boolean",
      "default": true,
      "requires": "katex",
      "group": "features"
    }
  ],
  "routes": [
    { "path": "/", "label": "首页", "labelEn": "Home" },
    { "path": "/posts/", "label": "文章", "labelEn": "Posts" },
    { "path": "/archive/", "label": "归档", "labelEn": "Archive" },
    { "path": "/tags/", "label": "标签", "labelEn": "Tags" },
    { "path": "/projects/", "label": "作品", "labelEn": "Projects" },
    { "path": "/notes/", "label": "小笺", "labelEn": "Notes" },
    { "path": "/about/", "label": "关于", "labelEn": "About" }
  ],
  "capabilities": { "catalog": 1, "provides": ["archive", "tags", "pagination", "jsonld", "shareImage", "notes", "katex"] }
}
```

Key constraints:

- `build.packageManager`: `"npm"` | `"pnpm"` | `"bun"`. **Critical**: whenever `"pnpm"` is declared, `package.json` **must** specify `"packageManager": "pnpm@<version>"`, otherwise `pnpm/action-setup` fails immediately in GitHub Actions.
- `build.rewriteBase`: set to `true` if the theme or Markdown body images (e.g., `/uploads/x.png`) assume root deployment; the build pipeline rewrites `href`, `src`, `srcset`, and `url()` for project subpaths.
- `routes[]`: trailing slashes must match the real generated routes; Studio uses this list for custom menus and prunes invalid menu entries when switching themes.
- `options[]`: supports dot-separated nested keys (e.g., `"features.rss"`); `type` is `"number" | "boolean" | "string" | "select" | "image"`, with optional `min`, `max`, `step`, `choices`, `group`, `hint`, and `hintEn`. Studio renders groups `"look"`, `"content"`, and `"features"` (default `"look"`). `type: "image"` renders an image path input + upload + clear (its `default` must be a string); `select` choices are `{ value, label, labelEn? }[]` and `default` must match one of them.
- **Capabilities must have a visible effect**: `provides` / `requires` only declare capabilities whose effect is clearly visible on the published site; merely reading a field or styling `accent-color` / `:focus-visible` / `::selection` does not count. `themeColor` requires the primary colour to visibly change with `themeColorHue`; monochrome themes must not declare `themeColorHue` / `themeColor`. The checker enforces the option and visible CSS usage for `themeColor`.

### 4.2 Theme Options vs. Site-Level Settings

Settings live in two layers: **theme options** are declared in `.site.json#options` (rendered under `/#/theme`); **site-level settings** are written directly to `src/data/site.json` by `/#/site` and must **not** be duplicated in `.site.json#options`.

| Key in `src/data/site.json` | Layer | Required Theme Behavior |
|---|---|---|
| `themeColorHue` | Theme option | Applies 0–360 hue to the theme's primary accent color (prefer reusing the theme's native color token pattern); only expose it when declaring the `themeColor` capability with a visible primary-colour change; monochrome themes must not declare it. |
| `postsPerPage` | Theme option | Static pagination using `Number.isFinite(n) && n >= 1 ? Math.floor(n) : default`; hide pagination controls when there is only 1 page. |
| `features.rss` | Theme option | When `false`, `/rss.xml` emits an empty item list and `<head>` omits the RSS autodiscovery `<link>`. |
| `features.katex` | Theme option | Toggles KaTeX math rendering (required theme option: `type: "boolean"`, `default: true`, `requires: "katex"`; `capabilities.provides` must include `katex`, and `src/data/site.json#features.katex` defaults truthy). The checker always verifies `.katex` markup and KaTeX CSS in builds. |
| `banner.src` / `banner.position` | Theme option | Theme-owned site-wide banner. Fuwari declares `banner.src` (`type: "image"`, default `""`) and `banner.position` (`type: "select"`, default `"center"`, choices `top` / `center` / `bottom`), both with `requires: "banner"`. Only a non-empty safe asset URL (`/...` or `http(s)://`; reject `//`, `javascript:`, `data:`, etc.) enables the banner; empty restores the no-banner layout. Image credit is not exposed as an option. Themes that do not declare banner options do not show them; Studio preserves hidden values across theme switches. |
| `shareImage` | Site-level | Site share image path or URL: accepts `/...`, `http://`, and `https://` (asset allowlist rejects `//`, `javascript:`, `data:`, `mailto:`). Effective og:image priority: article `cover` → `site.json#shareImage` → theme default share image; non-article pages use `shareImage` → theme default. Empty/cleared falls back to the theme default. Resolve to an absolute URL with `BASE_PATH` and language prefix. |
| `features.robots` | Site-level | When `false`, `robots.txt` outputs `Disallow: /` with no `Sitemap:` line, and public pages emit `<meta name="robots" content="noindex, nofollow">`. |
| `lang` | Site-level | Drives `<html lang>`, `og:locale`, date formatting, and all UI copy; constrained by `.site.json#languages`. |
| `analytics.id` / `analytics.showOnSite` | Site-level | Inject the user's own GoatCounter script **only** when `analytics.id` matches `/^[a-z0-9-]+$/i`. Never proxy analytics through Colophon or read any API key from `site.json`. |
| `identity.logo` / `favicon` / `footer` | Site-level | Accept site-relative paths and `https://` URLs (validated by the asset allowlist); override defaults when non-empty. |
| `menu[]` | Site-level | Override default navigation when non-empty; validate `href` with the navigation allowlist and prepend `BASE_URL` to site-relative paths. |
| `verification.google` / `bing` | Site-level | Emit `google-site-verification` / `msvalidate.01` meta tags when non-empty. |

---

## 5. Required Routes & Astro Configuration

### 5.1 Required Routes (11 total)

| Route | Requirements |
|---|---|
| `/` | Homepage, exactly one `<h1>`; clean empty states for zero posts or zero projects, no upstream boilerplate. |
| `/posts/<slug>/` | Post detail page; post title uses `<h1>` (not `<div>` or `<h2>`); drafts (`draft: true`) must not generate public pages. |
| `/projects/` | Projects index, exactly one `<h1>`, sorted by `order` ascending, **rendered directly in SSR HTML** (not an empty client-side shell); render localized period for projects with `start`/`end`. |
| `/about/` | About page, exactly one `<h1>`, rendered from `src/content/spec/about.md` (falls back to `profile.bio \|\| profile.tagline`). |
| `/archive/` | Content timeline, exactly one `<h1>`, grouping posts by year descending; SSR outputs posts (`data-timeline="posts"`, anchor `#posts`, `published` desc) and projects (`data-timeline="projects"`, anchor `#projects`, `start` desc, `end: present` labeled 至今/迄今/Present, projects without `start` sorted by `order` ascending at the end, dated projects display localized period e.g. `2024.09 — 至今` / `Sep 2024 — Present`, items carry `data-project-period` / `data-project-order`). |
| `/tags/` | Tag index and per-tag pages, exactly one `<h1>`; normalize tag slugs into safe single path segments (e.g., `A/B` and `A B` merge with no slashes). Paginated tag routes emit base/language-aware `rel="prev"` / `rel="next"` like post lists. |
| `/notes/` | Notes heatmap page (floor requirement since 0.4), exactly one `<h1>`; SSR outputs a GitHub/flomo-style recent-year activity heatmap (`data-notes-heatmap`, 53 columns × 7 rows, 365 in-window day cells `data-notes-heatmap-cell`, localized month labels `data-notes-heatmap-month`, a 0–4 level legend, active day cells with `data-notes-day="YYYY-MM-DD"`, `data-note-count`, `data-note-level`, and `href="#note-YYYY-MM-DD"` jump links) plus a month → day grouped timeline (`data-note-month-group`, `data-note-day`, `data-note-slug`, day target `id="note-YYYY-MM-DD"`); theme accent colors and single-color themes both work; localized empty state; default nav includes a localized Notes link with active state; content card shows `data-count="notes"` and a base/language-aware `/notes/` link. Notes have **no tags** and must not generate `/notes/tag/` pages, tag links, or tag styling; notes must not appear in `/archive/`, `/rss.xml/`, `/tags/`, or site search. |

| `/404` | Outputs `dist/404.html`, exactly one `<h1>`, link back to home, and complete `<head>`. |
| `/rss.xml` | Valid RSS XML, excludes drafts, includes `BASE_URL` in links, reads author/site metadata from `profile.json`, respects `features.rss`. |
| `/robots.txt` | Generated dynamically with a `BASE_URL`-aware `Sitemap:` line; respects `features.robots`. When using `astro-robots-txt`, pass `policy` and `sitemap` to the integration directly instead of adding a shadowed `src/pages/robots.txt.ts`. |
| `/sitemap-index.xml` | Generated by `@astrojs/sitemap` with `lastmod: new Date()`. Any `filter` must strip `BASE_PATH` before matching root-relative paths. |

Legacy routes (e.g., `/blog/` or `/work/` from an upstream theme): keep static redirect pages with `BASE_URL` (`canonical` + `meta http-equiv="refresh"` + `location.replace` + `noindex`) and exclude them from the sitemap so existing external links keep working.

### 5.2 Required `astro.config.*` Setup

```js
const basePath = process.env.BASE_PATH || "/";
const basePrefix = basePath.replace(/\/+$/, "");

export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: basePath,
  integrations: [
    sitemap({
      lastmod: new Date(),
      filter: (page) => {
        const pathname = new URL(page).pathname;
        const rel =
          basePrefix && (pathname === basePrefix || pathname.startsWith(`${basePrefix}/`))
            ? pathname.slice(basePrefix.length) || "/"
            : pathname;
        return !/^\/(blog|work)(\/|$)/.test(rel);
      },
    }),
  ],
});
```

---

## 6. `<head>` SEO & Security Baseline

### 6.1 Required `<head>` Metadata

Every public HTML page (including `/404`, excluding legacy redirect pages) must emit:

- Absolute `canonical` URL (including `BASE_PATH`)
- Exactly one JSON-LD block: `BlogPosting` on post pages, `WebSite` on all other pages (home, archive, projects, about, tags, 404, paginated lists); escape `<`, `>`, `&`, `\u2028`, and `\u2029` after `JSON.stringify`
- Open Graph: `og:type`, `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `og:image`
- Twitter Card: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- Share image priority: article `cover` → `site.json#shareImage` → theme default image (shipped under `public/`); non-article pages use `site.json#shareImage` → theme default. Resolve to an absolute URL with `BASE_PATH` (and language prefix in non-default shells). Empty/cleared `shareImage` falls back to the theme default and unsafe values are ignored
- Paginated list pages emit `<link rel="prev">` / `<link rel="next">` only when the previous/next page exists; hrefs are absolute and include `BASE_PATH` plus language prefix without duplication
- `theme-color` (prefer light/dark media-matched pair)
- Search-engine verification meta tags when configured

### 6.2 Security & Accessibility Baseline

All user-controlled URLs from Markdown frontmatter, `profile.json`, or `site.json` must pass protocol allowlist checks (case-insensitive; always reject `javascript:`, `data:`, and protocol-relative `//`):

- **Navigation / contact URLs** (`profile.social[].url`, `project.link`, `menu[].href`): allow `/`, `http://`, `https://`, and `mailto:`
- **Asset / image URLs** (`identity.logo`, `identity.favicon`, `post.cover`, `project.cover`, `profile.avatar`): allow `/`, `http://`, and `https://` (**reject `mailto:`**)

Additional requirements:

- Every `target="_blank"` link must include `rel="noopener noreferrer"`.
- Every page must have exactly one `<h1>`.

---

## 7. Internationalization (i18n), Multilingual Shells & Images

### 7.1 Multilingual Shells (Required)

Every language declared in `.site.json#languages` (at least `zh_CN` and `en`) must be built as its own shell from one shared content source. The default language (`src/data/site.json#lang`) lives at the site root; other languages live under `/<code>/` (for example `/repo/en/posts/hello-world/`). Student content is never translated.

- Default-language pages pick a visitor language before first paint: `localStorage["colophon-lang"]` (manual choice wins) → exact `navigator.languages` match → primary-language fallback → default language. Non-default language builds never redirect.
- The footer language switcher lists every declared language, marks the current one, writes `colophon-lang`, and links using the site-root base (for example `/repo/zh_TW/about/`). Never emit a doubled base such as `/repo/en/repo/...`.
- Every page emits `<link rel="alternate" hreflang="...">` for all declared languages.
- The 404 page must not run the language redirect: an arbitrary missing path must never get another language prefix, or it loops forever.
- Builds must work at both `BASE_PATH=/` and a project subpath (`/repo/`). Only root-relative links written by the student (`/uploads/...`, `/posts/...`) get the current language prefix; links already carrying the site-root base stay unchanged.
- Switching language changes only the URL prefix and shell copy; it never touches Markdown content.

### 7.2 Minimum i18n Coverage

- Fully cover at least `zh_CN` and `en`: navigation, homepage headings, post/project lists, pagination, archive, tags, search UI and empty results, About fallback text, footer, date formatting, empty states, 404 page, and control `aria-label`s.
- Changing `site.json#lang` changes only the site shell, never the user's Markdown content.
- Convert underscores to hyphens for `<html lang>` (`zh_CN` → `zh-CN`, `en` → `en`); map `en` to `en_US` for `og:locale`.

### 7.3 Image Rules

- Add `loading="lazy"` and `decoding="async"` to body images and non-hero avatars/covers.
- For local images under `public/`, read actual pixel dimensions at build time (via a rehype / Markdown plugin) and emit `width` and `height`:
  - Decode paths with `decodeURIComponent` (for CJK / space filenames);
  - Verify with `fs.realpathSync` that resolved paths stay within `public/`;
  - For remote images or unreadable files, add only `loading="lazy"` and `decoding="async"`—never fabricate fixed dimensions.
- Do **not** rewrite Markdown image `src` URLs or auto-convert images to WebP during build.

---

## 8. Onboarding Workflow & Verification Checklist

### Step 1: Build the theme & `.site.json`

Place the source under `themes/<id>/` and fulfill Sections 2–7 along with clean starter content.

> Tip: test both with starter content (including cover image and tags) **and** with empty posts/projects directories to make sure static routes and empty states build cleanly.

### Step 2: Local Dual-Path Build & Static Checks

Run type checks plus both root-path and subpath builds (replace `pnpm` with `npm` for npm-based themes):

```bash
cd themes/<id>
pnpm install
pnpm astro check

# 1) Root path (simulates <username>.github.io)
rm -rf dist && SITE_URL=https://example.github.io BASE_PATH=/ pnpm build

# 2) Project subpath (simulates <username>.github.io/demo/)
rm -rf dist && SITE_URL=https://example.github.io/demo BASE_PATH=/demo/ pnpm build
```

Verify the built `dist/` output:

- [ ] All 11 required route outputs exist: `index.html`, `posts/hello-world/index.html`, `projects/index.html`, `about/index.html`, `archive/index.html`, `tags/index.html`, `notes/index.html`, `404.html`, `rss.xml`, `robots.txt`, `sitemap-index.xml`; no `notes/tag/` directory exists
- [ ] Every public HTML page has `h1 = 1`, absolute `canonical`, `application/ld+json`, `og:image`, and `theme-color`
- [ ] No `localhost` links or upstream author placeholder copy remain in `dist/`
- [ ] `robots.txt` references the subpath-correct `sitemap-index.xml`; setting `features.robots: false` produces `Disallow: /` and page `noindex`
- [ ] `sitemap-0.xml` includes `<lastmod>` and excludes legacy redirect routes
- [ ] Switching `src/data/site.json#lang` between `zh_CN` and `en` updates `<html lang>`, `og:locale`, and all shell copy cleanly
- [ ] Every declared language has its own built directory (`/<code>/` for non-default languages); footer switcher links contain no doubled base; `404.html` contains no language redirect

### Step 3: Register in `themes.json`, Add Preview & Theme Demo Site

> `themes/template` (Colophon Starter) is an internal developer template and CI/checker sample — do **not** add it to the user-facing `themes.json`.

0. Create or maintain the theme demo repository named `colophon-<id>` (for example `colophon-cactus`, `colophon-sphere`). It should be essentially a fork of the upstream theme with no or only minimal changes, used solely to showcase the theme; filler content is not required and it may keep the upstream template content as-is. Do not confuse it with `colophon-demo`, which is the Colophon product demo/testing site.
1. Add `previews/<id>.png` (`1720×1334`).
2. Append an entry to root `themes.json`:

```json
{
  "id": "<id>",
  "name": "Theme Name",
  "description": "One-line summary of the visual style and ideal use case.",
  "demo": "https://gakkilov3.github.io/colophon-<id>/",
  "dir": "themes/<id>",
  "thumb": "https://raw.githubusercontent.com/GakkiLov3/colophon-themes/main/previews/<id>.png"
}
```

### Step 4: Live End-to-End Verification (Required Before Merge)

A passing local build is not sufficient on its own. Create a test site (or switch an existing one) in <https://colophonapp.pages.dev/app/>, publish once, and check every route on the live GitHub Pages URL:

```bash
BASE="https://<your-user>.github.io/<test-repo>"
for seg in "" "posts/hello-world/" "projects/" "about/" "archive/" "tags/" "notes/" "rss.xml" "robots.txt" "sitemap-index.xml"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/$seg")
  echo "$code  $BASE/$seg"
done
# Also confirm the 404 page renders cleanly and the og:image URL returns HTTP 200
```

Inspect in a real browser:

- [ ] Home, post, projects, about, archive, tags, notes heatmap (theme-accent or monochrome palette), and 404 render cleanly in light and dark modes; clicking a filled date cell jumps to that day in the notes timeline; default Notes nav link and content-card count are correct; no notes tag UI/routes exist
- [ ] Changing `themeColorHue`, `postsPerPage`, and `lang` (`zh_CN` ↔ `en`) and republishing takes effect live
- [ ] Switching languages from every language page (including via the footer switcher, and on a nonexistent path) lands on the right page without doubling the base or redirect-looping
- [ ] Switching from the new theme to `fuwari` and back preserves all posts, projects, notes, `about.md`, and settings

---

## 9. Commit & PR Guidelines

- **Small, focused commits**: one logical change per commit, using English commit messages:
  - New theme: `feat(themes): add <id>`
  - Single-theme fix: `fix(<id>): <summary>`
  - Cross-theme update: `fix(themes): <summary>`
  - Documentation: `docs: <summary>`
- **Include in your PR description**:
  - Summary of changes and scope (for new themes, include the upstream repository URL and license)
  - Output of root-path and subpath local builds
  - Live verification URL and route `curl` results
  - Light and dark screenshots if visual output changed

---

## 10. v0.3.5–0.4 theme architecture addendum

- **Shared kit**: `_shared/` is the single source of truth; `pnpm sync:kit` copies it byte-for-byte into each theme's `src/_colophon/`. Themes must not duplicate head / i18n / robots / analytics / social / multilingual / markdown / images / notes / code-copy implementations. After editing shared files run sync; CI runs `pnpm sync:kit:check`.
- **Capability catalog**: `.site.json` must declare `capabilities: { catalog: 1, provides: [...] }`; options use `requires` (e.g. `postsPerPage -> pagination`, `themeColorHue -> themeColor`, `features.katex -> katex`, `banner.src` / `banner.position -> banner`). The app only renders options whose required capability is provided (not greyed out).
- **Multilingual shells are mandatory**: every theme must support every language declared in `.site.json#languages` (at least `zh_CN` + `en`). `pnpm check:theme <id>` builds temporary fixture content at both `/` and `/demo/`, and verifies head tags, language output directories, footer switcher links without duplicated base, and no language redirect on 404.
- **Universal Markdown**: every theme must render Admonitions, GitHub cards `::github{...}`, Spoiler `:spoiler[...]` and `::video{src="..."}`. Plugins and base styles live in `_shared/markdown.ts` / `_shared/markdown.css` and support both remark/rehype (Astro 4/5) and Satteri (Astro 7).
- **Math (KaTeX)**: mandatory floor for every bundled theme — `.site.json` must declare `katex` in `capabilities.provides` and a `features.katex` boolean option (`default: true`, `requires: "katex"`), and `src/data/site.json#features.katex` defaults truthy. Parse `$...$` / `$$...$$` via the theme's Markdown pipeline and include `katex/dist/katex.css`. The checker always asserts `.katex` markup and KaTeX CSS in built pages (no silent skip).
- **Code highlight + copy button**: code blocks must be syntax-highlighted (Expressive Code or Shiki). Include `_colophon/CodeCopy.astro` in layouts: it renders a hidden `data-colophon-code-copy` marker with localized labels (`复制代码` / `Copy code`, `已复制` / `Copied`) and a framework-free script that adds a copy button to every plain `<pre>` without one (Expressive Code keeps its own). Styles live in `_shared/markdown.css`.
- **Banner option**: `type: "image"` options are supported (`banner.src` in Fuwari, default `""`, with `banner.position` `select`: `top` / `center` / `bottom`). `banner.enable` is true only for a safe non-empty asset URL (`/...` or `http(s)://`; reject `//`, `javascript:`, etc.); local `/uploads/...` paths must respect `BASE_PATH`; empty restores the no-banner layout. Credit is not exposed. Themes without banner options hide them and Studio preserves hidden values when switching away and back.
- **Archive timelines**: `/archive/` must output both the posts timeline and the projects timeline with `data-timeline="posts"` / `data-timeline="projects"`.
- **Social & WeChat**: when `profile.social` is non-empty it must render on home / about / footer. Use the shared inline SVG icons from `_shared/social.ts`. WeChat entries never become `<a>`: show the icon plus the WeChat ID as plain text. Unknown platforms fall back to the generic link icon.
- **Project periods & timelines (0.3.7)**: `src/content/projects/*.md` accepts optional `start` / `end` (`YYYY-MM`, `end: present`); `.site.json#projectFields` includes `start` and `end`. `formatProjectPeriod(start, end, lang)` lives in `_shared/i18n.ts` (`zh_CN/zh_*`: `YYYY.MM — 至今` or `zh_TW` `迄今`; non-zh: `Mon YYYY — Present`). `/archive/` keeps anchors `#posts` / `#projects` and `data-timeline` attributes, sorts projects by `start` desc with undated projects by `order` at the end, and marks items with `data-project-period` / `data-project-order`. `/projects/` remains sorted by `order` and shows the localized period when present.
- **Notes (0.4 floor capability, no tags)**: `capabilities.provides` includes `notes`, `content.notes` is required, and `routes` includes `/notes/`. Every theme implements `/notes/` with a GitHub/flomo-style recent-year activity heatmap plus a month → day timeline where clicking a filled date cell jumps to that day (navigation, content card entry, empty state; theme accent colors or monochrome); no `/notes/tag/` pages or tag UI exist. Heatmap grouping, sorting, matrix, levels, and URLs come from `_shared/notes.ts`; base styles from `_shared/notes.css`; visual details are theme-specific. The checker unconditionally injects cross-month / same-day fixtures, checks the 365 cells, levels, localized month labels, legend, jump links/targets, timeline order, no tag artifacts, and verifies the empty state and missing-directory builds for every theme.
- **Content entry (0.3.7)**: Fuwari's Categories card slot becomes a Content card (`data-content-card`) showing SSR post/project/notes counts (`data-count="posts"` / `"projects"` / `"notes"`) linking to `/archive/#posts`, `/archive/#projects`, and `/notes/` (base/language aware via `url()` / `BASE_URL`); its Tags card (`id="tags"`) stays independent. Cactus, Sphere, and template expose an equivalent visible entry (footer) with the same markers and SSR counts.
- **Site share image & head (0.3.7)**: layouts read sanitized `site.json#shareImage` and pass `siteShareImage` to shared `Head`; og:image priority is article cover → site shareImage → theme default (non-article pages use site shareImage → theme default). Shared `Head` accepts `prevUrl`/`nextUrl` and emits absolute `rel="prev"`/`rel="next"` links, base and language aware. JSON-LD must be `BlogPosting` on post pages and `WebSite` everywhere else, exactly one per page.
- **Template & checker**: minimal compliant theme is `themes/template` (standalone repo `colophon-theme-template`), kept as a developer template/CI sample and intentionally not listed in the user-facing `themes.json`. Contract table and checker guide: [THEMES.md](./THEMES.md). New themes must pass `pnpm check:theme <id>` and real-site verification before merge. The checker injects 2 fixture posts (plus the starter post = 3 total to exercise pagination) and 2 fixture projects (plus the starter = 3 total; present + finished periods), a generated PNG share image/banner, a fixture tag (`check` on both injected posts), `$E = mc^2$`, a `js` code block and a raw `<iframe>`; it checks JSON-LD types, mandatory `.katex` markup/CSS, highlight/copy hooks, video iframes, project timeline ordering/localized periods, `/projects/` order, content card counts/links, share-image og:image at `/`, `/demo/` and `/en/`, pagination `rel=prev/next` (including last page without `next` and paginated tag routes such as Cactus `/tags/check/2/`), and banner output when declared.
