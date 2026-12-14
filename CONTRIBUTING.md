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
- Optional enhancements: reading time, table of contents (TOC), pinned posts, prev/next links, project detail pages, KaTeX math support, etc.

### Where themes must NOT differ (hard contract)

- Content directory paths and frontmatter contract fields
- The 10 required routes and their core behavior
- Behavior of site-level settings and declared theme options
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
   - `src/content/spec/about.md`
   - `src/data/profile.json`
   - `src/data/site.json`
5. Add a preview thumbnail at `previews/<id>.png`: recommended size `1720×1334`, captured in the theme's default appearance with starter content, **`localStorage.clear()` run beforehand**, and no personal data.
6. Avoid cross-file Tailwind `@apply` rules to keep CSS builds reliable across environments.

---

## 3. Content Contract (Immutable)

Colophon Studio reads and writes only the 5 paths and fields below. Every theme's Content Collection schema must accept them cleanly:

| Path | Contract Fields / Format | Schema & Compatibility Rules |
|---|---|---|
| `src/content/posts/*.md` | `title`, `published`, `description`, `tags`, `cover` | **Flat `*.md` files only**—no `<slug>/index.md`. Schema must accept empty strings, unquoted `YYYY-MM-DD` dates, and trim/drop empty items in `tags`. |
| `src/content/projects/*.md` | `title`, `cover`, `link`, `description`, `order` | **Flat `*.md` files only**. Do **not** require non-contract fields such as `published`, `tags`, or `repoUrl`. |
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
    "profile": "src/data/profile.json"
  },
  "postFields": ["title", "published", "description", "tags", "cover"],
  "projectFields": ["title", "cover", "link", "description", "order"],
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
    }
  ],
  "routes": [
    { "path": "/", "label": "首页", "labelEn": "Home" },
    { "path": "/posts/", "label": "文章", "labelEn": "Posts" },
    { "path": "/archive/", "label": "归档", "labelEn": "Archive" },
    { "path": "/tags/", "label": "标签", "labelEn": "Tags" },
    { "path": "/projects/", "label": "作品", "labelEn": "Projects" },
    { "path": "/about/", "label": "关于", "labelEn": "About" }
  ]
}
```

Key constraints:

- `build.packageManager`: `"npm"` | `"pnpm"` | `"bun"`. **Critical**: whenever `"pnpm"` is declared, `package.json` **must** specify `"packageManager": "pnpm@<version>"`, otherwise `pnpm/action-setup` fails immediately in GitHub Actions.
- `build.rewriteBase`: set to `true` if the theme or Markdown body images (e.g., `/uploads/x.png`) assume root deployment; the build pipeline rewrites `href`, `src`, `srcset`, and `url()` for project subpaths.
- `routes[]`: trailing slashes must match the real generated routes; Studio uses this list for custom menus and prunes invalid menu entries when switching themes.
- `options[]`: supports dot-separated nested keys (e.g., `"features.rss"`); `type` is `"number" | "boolean" | "string" | "select"`, with optional `min`, `max`, `step`, `choices`, `group`, `hint`, and `hintEn`. Studio renders groups `"look"`, `"content"`, and `"features"` (default `"look"`).

### 4.2 Theme Options vs. Site-Level Settings

Settings live in two layers: **theme options** are declared in `.site.json#options` (rendered under `/#/theme`); **site-level settings** are written directly to `src/data/site.json` by `/#/site` and must **not** be duplicated in `.site.json#options`.

| Key in `src/data/site.json` | Layer | Required Theme Behavior |
|---|---|---|
| `themeColorHue` | Theme option | Applies 0–360 hue to the theme's accent color (prefer reusing the theme's native color token pattern). |
| `postsPerPage` | Theme option | Static pagination using `Number.isFinite(n) && n >= 1 ? Math.floor(n) : default`; hide pagination controls when there is only 1 page. |
| `features.rss` | Theme option | When `false`, `/rss.xml` emits an empty item list and `<head>` omits the RSS autodiscovery `<link>`. |
| `features.katex` | Theme option (optional) | Toggles KaTeX math rendering for themes that support math. |
| `features.robots` | Site-level | When `false`, `robots.txt` outputs `Disallow: /` with no `Sitemap:` line, and public pages emit `<meta name="robots" content="noindex, nofollow">`. |
| `lang` | Site-level | Drives `<html lang>`, `og:locale`, date formatting, and all UI copy; constrained by `.site.json#languages`. |
| `analytics.id` / `analytics.showOnSite` | Site-level | Inject the user's own GoatCounter script **only** when `analytics.id` matches `/^[a-z0-9-]+$/i`. Never proxy analytics through Colophon or read any API key from `site.json`. |
| `identity.logo` / `favicon` / `footer` | Site-level | Accept site-relative paths and `https://` URLs (validated by the asset allowlist); override defaults when non-empty. |
| `menu[]` | Site-level | Override default navigation when non-empty; validate `href` with the navigation allowlist and prepend `BASE_URL` to site-relative paths. |
| `verification.google` / `bing` | Site-level | Emit `google-site-verification` / `msvalidate.01` meta tags when non-empty. |

---

## 5. Required Routes & Astro Configuration

### 5.1 Required Routes (10 total)

| Route | Requirements |
|---|---|
| `/` | Homepage, exactly one `<h1>`; clean empty states for zero posts or zero projects, no upstream boilerplate. |
| `/posts/<slug>/` | Post detail page; post title uses `<h1>` (not `<div>` or `<h2>`); drafts (`draft: true`) must not generate public pages. |
| `/projects/` | Projects index, exactly one `<h1>`, sorted by `order` ascending, **rendered directly in SSR HTML** (not an empty client-side shell). |
| `/about/` | About page, exactly one `<h1>`, rendered from `src/content/spec/about.md` (falls back to `profile.bio \|\| profile.tagline`). |
| `/archive/` | Archive page, exactly one `<h1>`, grouped by year in descending order. |
| `/tags/` | Tag index and per-tag pages, exactly one `<h1>`; normalize tag slugs into safe single path segments (e.g., `A/B` and `A B` merge with no slashes). |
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
- Exactly one JSON-LD block: `BlogPosting` on post pages, `WebSite` on all other pages; escape `<`, `>`, `&`, `\u2028`, and `\u2029` after `JSON.stringify`
- Open Graph: `og:type`, `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `og:image`
- Twitter Card: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- Default share image fallback: when a post has no cover, `og:image` and `twitter:image` must fall back to a real image shipped under `public/`, resolved to an absolute URL with `BASE_URL`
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

- [ ] All 10 required outputs exist: `index.html`, `posts/hello-world/index.html`, `projects/index.html`, `about/index.html`, `archive/index.html`, `tags/index.html`, `404.html`, `rss.xml`, `robots.txt`, `sitemap-index.xml`
- [ ] Every public HTML page has `h1 = 1`, absolute `canonical`, `application/ld+json`, `og:image`, and `theme-color`
- [ ] No `localhost` links or upstream author placeholder copy remain in `dist/`
- [ ] `robots.txt` references the subpath-correct `sitemap-index.xml`; setting `features.robots: false` produces `Disallow: /` and page `noindex`
- [ ] `sitemap-0.xml` includes `<lastmod>` and excludes legacy redirect routes
- [ ] Switching `src/data/site.json#lang` between `zh_CN` and `en` updates `<html lang>`, `og:locale`, and all shell copy cleanly
- [ ] Every declared language has its own built directory (`/<code>/` for non-default languages); footer switcher links contain no doubled base; `404.html` contains no language redirect

### Step 3: Register in `themes.json`, Add Preview & Theme Demo Site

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
for seg in "" "posts/hello-world/" "projects/" "about/" "archive/" "tags/" "rss.xml" "robots.txt" "sitemap-index.xml"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/$seg")
  echo "$code  $BASE/$seg"
done
# Also confirm the 404 page renders cleanly and the og:image URL returns HTTP 200
```

Inspect in a real browser:

- [ ] Home, post, projects, about, archive, tags, and 404 render cleanly in light and dark modes
- [ ] Changing `themeColorHue`, `postsPerPage`, and `lang` (`zh_CN` ↔ `en`) and republishing takes effect live
- [ ] Switching languages from every language page (including via the footer switcher, and on a nonexistent path) lands on the right page without doubling the base or redirect-looping
- [ ] Switching from the new theme to `fuwari` and back preserves all posts, projects, `about.md`, and settings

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

## 10. v0.3.5 theme architecture addendum

- **Shared kit**: `_shared/` is the single source of truth; `pnpm sync:kit` copies it byte-for-byte into each theme's `src/_colophon/`. Themes must not duplicate head / i18n / robots / analytics / social / multilingual / markdown / images implementations. After editing shared files run sync; CI runs `pnpm sync:kit:check`.
- **Capability catalog**: `.site.json` must declare `capabilities: { catalog: 1, provides: [...] }`; options use `requires` (e.g. `postsPerPage -> pagination`, `themeColorHue -> themeColor`, `features.katex -> katex`). The app only renders options whose required capability is provided (not greyed out).
- **Multilingual shells are mandatory**: every theme must support every language declared in `.site.json#languages` (at least `zh_CN` + `en`). `pnpm check:theme <id>` builds temporary fixture content at both `/` and `/demo/`, and verifies head tags, language output directories, footer switcher links without duplicated base, and no language redirect on 404.
- **Universal Markdown**: every theme must render Admonitions, GitHub cards `::github{...}`, Spoiler `:spoiler[...]` and `::video{src="..."}`. Plugins and base styles live in `_shared/markdown.ts` / `_shared/markdown.css` and support both remark/rehype (Astro 4/5) and Satteri (Astro 7).
- **Archive timelines**: `/archive/` must output both the posts timeline and the projects timeline with `data-timeline="posts"` / `data-timeline="projects"`.
- **Social & WeChat**: when `profile.social` is non-empty it must render on home / about / footer. Use the shared inline SVG icons from `_shared/social.ts`. WeChat entries never become `<a>`: show the icon plus the WeChat ID as plain text. Unknown platforms fall back to the generic link icon.
- **Template & checker**: minimal compliant theme is `themes/template` (standalone repo `colophon-theme-template`). Contract table and checker guide: [THEMES.md](./THEMES.md). New themes must pass `pnpm check:theme <id>` and real-site verification before merge.
