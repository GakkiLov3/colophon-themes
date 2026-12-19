# Firefly (Colophon theme)

Firefly is Colophon's feature flagship theme, adapted from [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) (MIT) onto the Colophon content contract. Fuwari remains available as the lighter classic option.

## Colophon floors

- Fixed content paths, bilingual shells (`zh_CN` + `en`), per-entry translations and `about.en.md`.
- Works, notes, archive, tags, RSS, robots and sitemap follow the shared `_shared/` contract; the Firefly upstream pages for comments, guestbook, friends, dynamics, gallery, sponsor, book/music/anime trackers and live2d were removed.
- Shared 0.6.1 floors: in-site search (posts + projects), share / copy link / local QR (post + project details) and best-effort build-time GitHub cards.
- Firefly extras kept: banner wallpaper, profile + stats + tags + calendar sidebar widgets, card/list project filters, word count / reading time, floating table of contents and dark mode.

Build (Colophon multilingual wrapper):

```bash
pnpm install
SITE_URL=https://example.github.io BASE_PATH=/ pnpm build
```

See the repository root `THEMES.md` for the full contract. Licensed under MIT; see `LICENSE`.
