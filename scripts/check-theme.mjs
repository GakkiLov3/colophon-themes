#!/usr/bin/env node
/**
 * Colophon theme checker.
 *
 * Usage:
 *   node scripts/check-theme.mjs <id> [--root-only]
 *   node scripts/check-theme.mjs all
 *
 * It verifies static contract drift, then injects one temporary fixture post
 * plus social entries (always restored in finally), builds the theme at both
 * the site root and under /demo/, and checks the built HTML/CSS/RSS/robots.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCK_NAMESPACE = createHash("sha256").update(ROOT).digest("hex").slice(0, 8);
const SHARED = path.join(ROOT, "_shared");
const THEMES = path.join(ROOT, "themes");
/** 0.6.9 单一主题能力目录：每个主题的 .site.json#capabilities.provides 只能引用这里登记过的 key。 */
const CAPABILITY_CATALOG_PATH = path.join(ROOT, "capabilities.json");
const CAPABILITY_CATALOG = JSON.parse(fs.readFileSync(CAPABILITY_CATALOG_PATH, "utf8"));
const CAPABILITY_MAP = new Map((CAPABILITY_CATALOG.capabilities ?? []).map((entry) => [entry.key, entry]));
const THEME_REGISTRY_PATH = path.join(ROOT, "themes.json");
const THEME_REGISTRY = JSON.parse(fs.readFileSync(THEME_REGISTRY_PATH, "utf8"));
const MIT_LICENSE_BODY = `Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;
const normalizeLicenseText = (text) => text.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trim();
const fixtureName = "zz-colophon-check-fixture";
const fixtureNameB = "zz-colophon-check-fixture-b";
const fixtureProjectName = "zz-colophon-check-project";
const fixtureProjectNameB = "zz-colophon-check-project-b";
const fixturePhrase = "COLOPHON_CHECK_FIXTURE";
const fixtureTitleB = "Colophon Check Fixture B";
const fixtureDraftName = "zz-colophon-check-fixture-draft";
const fixtureDraftPhrase = "COLOPHON_CHECK_DRAFT_ONLY";
const fixtureProjectTitle = "Colophon Check Project Present";
const fixtureProjectTitleB = "Colophon Check Project Finished";
const fixtureTitleEn = "Colophon Check Fixture EN Translation";
const fixtureProjectTitleEn = "Colophon Check Project Present EN";
const fixtureTitleKo = "콜로폰 체크 픽스처 KO 번역";
const fixtureProjectTitleKo = "콜로폰 체크 프로젝트 현재 KO";
const fixtureFallbackPostMark = "中文主语言回退正文";
const fixtureFallbackProjectMark = "中文作品回退正文";
const fixtureAboutEn = "COLOPHON_CHECK_ABOUT_EN";
const fixtureGithubDescription = "COLOPHON_CHECK_GITHUB_CARD_DESC";
const fixtureGithubRepo = "GakkiLov3/colophon";
const fixtureGithubFallbackRepo = "GakkiLov3/colophon-offline-fallback";
const fixtureGithubCards = {
  [fixtureGithubRepo.toLowerCase()]: {
    description: fixtureGithubDescription,
    stars: 1234,
    forks: 56,
    language: "TypeScript",
    license: "MIT",
    avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
  },
};
const fixtureBannerImage = "zz-colophon-banner.png";
const fixtureShareImage = "zz-colophon-share.png";
const fixturePngBase64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const fixtureMarkdownB = `---
title: ${fixtureTitleB}
published: 2025-12-31
description: ${fixturePhrase} B description
tags:
  - check
cover: ""
---
${fixturePhrase}_B

${fixtureFallbackPostMark}
`;
const fixtureNotePhrase = "COLOPHON_CHECK_NOTE";
const fixtureNoteNameA = "zz-colophon-check-note-a";
const fixtureNoteNameB = "zz-colophon-check-note-b";
const fixtureNoteNameC = "zz-colophon-check-note-c";
const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const fixtureProjectMarkdown = `---
title: ${fixtureProjectTitle}
cover: "//evil.example/cover.png"
link: '/\\evil.example/'
description: ${fixturePhrase} project present
tags:
  - project-check
order: 99
start: "2025-03"
end: present
---
## ${fixturePhrase}_PROJECT_SECTION

${fixturePhrase}_PROJECT_BODY paragraph with **${fixturePhrase}_PROJECT_BOLD** and [${fixturePhrase}_PROJECT_LINK](https://example.com/${fixturePhrase}_PROJECT_LINK).

![${fixturePhrase}_PROJECT_IMAGE](/uploads/colophon-project-check.png)

:::note
${fixturePhrase}_PROJECT_ADMONITION
:::

:spoiler[${fixturePhrase}_PROJECT_SPOILER]

Inline math: $a^2 + b^2 = c^2$.

\`\`\`js
console.log("${fixturePhrase}_PROJECT_CODE");
\`\`\`
`;
const fixtureProjectMarkdownB = `---
title: ${fixtureProjectTitleB}
cover: "/${fixtureShareImage}"
link: "https://example.com/colophon-check-project"
description: ${fixturePhrase} project finished
tags:
  - project-check
order: 98
start: "2024-01"
end: "2024-06"
---
${fixturePhrase}_PROJECT_BODY_B

${fixtureFallbackProjectMark}
`;
const fixtureMarkdown = `---
title: Colophon Check Fixture
published: 2026-01-01
description: ${fixturePhrase} description
tags:
  - check
cover: '/\\evil.example/cover.png'
---
![${fixturePhrase}_BASE](/demo/uploads/colophon-base-check.png)

:::note
${fixturePhrase}_ADMONITION
:::

> [!TIP]
${fixturePhrase}_GITHUB_ALERT

::github{repo="GakkiLov3/colophon"}
::github{repo="GakkiLov3/colophon-offline-fallback"}
::video{src="https://www.youtube.com/watch?v=dQw4w9WgXcQ"}
:::note[${fixturePhrase}_TITLE]
${fixturePhrase}_ADJACENT_ADMONITION
:::

::video{src="https://www.bilibili.com/video/BV1xx411c7mD"}
::video{src="https://example.com/not-a-video"}
:spoiler[${fixturePhrase}_SPOILER]

:::note
**${fixturePhrase}_INLINE_BOLD** and [${fixturePhrase}_INLINE_LINK](https://example.com/${fixturePhrase}_INLINE_LINK)
:::

- [x] ${fixturePhrase}_TASK_DONE
- [ ] ${fixturePhrase}_TASK_TODO

Inline math: $E = mc^2$.

\`\`\`js
const answer = 42;
console.log("${fixturePhrase}_CODE");
\`\`\`

<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="${fixturePhrase}_RAW_IFRAME" width="100%" height="400" loading="lazy"></iframe>
`;

const fixtureMarkdownEn = `---
title: ${fixtureTitleEn}
published: 2026-01-01
description: ${fixturePhrase} EN translation description
tags:
  - wrong-translation-tag
cover: "/uploads/wrong-translation-cover.png"
lang: en
translationOf: ${fixtureName}
---
${fixturePhrase}_EN_BODY paragraph with **${fixturePhrase}_EN_BOLD** and [${fixturePhrase}_EN_LINK](https://example.com/${fixturePhrase}_EN_LINK).

![${fixturePhrase}_EN_IMAGE](/demo/uploads/colophon-base-check.png)

:::note
${fixturePhrase}_EN_ADMONITION
:::

::github{repo="${fixtureGithubFallbackRepo}"}
`;
const fixtureProjectMarkdownEn = `---
title: ${fixtureProjectTitleEn}
cover: "/uploads/wrong-translation-project-cover.png"
link: "/wrong-translation-link"
description: ${fixturePhrase} EN project translation description
order: 999
start: "2020-01"
end: present
lang: en
translationOf: ${fixtureProjectName}
---
## ${fixturePhrase}_EN_PROJECT_SECTION

${fixturePhrase}_EN_PROJECT_BODY paragraph with **${fixturePhrase}_EN_PROJECT_BOLD**.

Inline math: $a^2 + b^2 = c^2$.

![${fixturePhrase}_EN_PROJECT_IMAGE](/uploads/colophon-project-check.png)

:::note
${fixturePhrase}_EN_PROJECT_ADMONITION
:::
`;

const fixtureMarkdownKo = `---
title: ${fixtureTitleKo}
published: 2026-01-01
description: ${fixturePhrase} KO translation description
tags:
  - wrong-translation-tag
cover: "/uploads/wrong-translation-cover.png"
lang: ko
translationOf: ${fixtureName}
---
${fixturePhrase}_KO_BODY 문단 with **${fixturePhrase}_KO_BOLD** and [${fixturePhrase}_KO_LINK](https://example.com/${fixturePhrase}_KO_LINK).

![${fixturePhrase}_KO_IMAGE](/demo/uploads/colophon-base-check.png)

:::note
${fixturePhrase}_KO_ADMONITION
:::

::github{repo="${fixtureGithubFallbackRepo}"}
`;
const fixtureProjectMarkdownKo = `---
title: ${fixtureProjectTitleKo}
cover: "/uploads/wrong-translation-project-cover.png"
link: "/wrong-translation-link"
description: ${fixturePhrase} KO project translation description
order: 999
start: "2020-01"
end: present
lang: ko
translationOf: ${fixtureProjectName}
---
## ${fixturePhrase}_KO_PROJECT_SECTION

${fixturePhrase}_KO_PROJECT_BODY 문단 with **${fixturePhrase}_KO_PROJECT_BOLD**.

Inline math: $a^2 + b^2 = c^2$.

![${fixturePhrase}_KO_PROJECT_IMAGE](/uploads/colophon-project-check.png)

:::note
${fixturePhrase}_KO_PROJECT_ADMONITION
:::
`;

const args = process.argv.slice(2);
const rootOnly = args.includes("--root-only");
const requested = args.filter((a) => !a.startsWith("--"));
const ids =
  requested.length === 0 || requested[0] === "all"
    ? fs
        .readdirSync(THEMES, { withFileTypes: true })
        .filter((e) => e.isDirectory() && fs.existsSync(path.join(THEMES, e.name, ".site.json")))
        .map((e) => e.name)
        .sort()
    : requested.flatMap((a) => a.split(",")).filter(Boolean);

const activeWorkRoots = new Set();
const activeLocks = new Set();

function cleanupCheckerWork() {
  for (const dir of activeWorkRoots) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
  activeWorkRoots.clear();
  for (const lock of activeLocks) {
    try {
      fs.rmSync(lock, { force: true });
    } catch {
      // ignore
    }
  }
  activeLocks.clear();
}

process.on("exit", cleanupCheckerWork);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    cleanupCheckerWork();
    process.exit(signal === "SIGINT" ? 130 : 143);
  });
}

function pidIsAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return Boolean(error && error.code === "EPERM");
  }
}

function acquireThemeLock(theme) {
  const lockFile = path.join(os.tmpdir(), `colophon-check-${LOCK_NAMESPACE}-${theme}.lock`);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      fs.writeFileSync(lockFile, `${process.pid}\n`, { flag: "wx" });
      activeLocks.add(lockFile);
      return lockFile;
    } catch {
      let owner = 0;
      try {
        const parsed = Number(fs.readFileSync(lockFile, "utf8").trim());
        owner = Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
      } catch {
        owner = 0;
      }
      // 空锁、损坏锁或死进程锁都可回收；只有存活的其他进程才视为占用。
      if (owner === 0 || (owner !== process.pid && !pidIsAlive(owner))) {
        try {
          fs.rmSync(lockFile, { force: true });
        } catch {
          // ignore
        }
        continue;
      }
      fail(theme, `已有另一个 check-theme 进程在检查 ${theme}；请等待它结束（锁：${lockFile}）`);
    }
  }
  fail(theme, `无法取得 check-theme 锁：${lockFile}`);
}

function copyThemeForCheck(theme, sourceDir) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), `colophon-check-${theme}-${process.pid}-`));
  activeWorkRoots.add(tmpRoot);
  const targetDir = path.join(tmpRoot, theme);
  // 只跳过顶层生成/缓存目录；跳过符号链接，避免把任意目标拷进临时副本。
  const skippedTopLevel = new Set(["node_modules", ".astro", "dist", ".git"]);
  fs.cpSync(sourceDir, targetDir, {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(sourceDir, src);
      if (!rel) return true;
      const top = rel.split(path.sep)[0];
      if (skippedTopLevel.has(top)) return false;
      try {
        if (fs.lstatSync(src).isSymbolicLink()) return false;
      } catch {
        return false;
      }
      return true;
    },
  });
  const nodeModules = path.join(sourceDir, "node_modules");
  if (fs.existsSync(nodeModules)) {
    fs.symlinkSync(nodeModules, path.join(targetDir, "node_modules"), process.platform === "win32" ? "junction" : "dir");
  }
  return { tmpRoot, targetDir };
}

function fail(theme, message) {
  console.error(`✗ [${theme}] ${message}`);
  process.exitCode = 1;
  const error = new Error(message);
  error.logged = true;
  throw error;
}

function warnOrFail(theme, condition, message) {
  if (!condition) fail(theme, message);
}

function relList(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...relList(full, base));
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out.sort();
}

function assertSync(theme, themeDir) {
  const sharedFiles = relList(SHARED);
  const destDir = path.join(themeDir, "src", "_colophon");
  const destFiles = relList(destDir);
  for (const rel of sharedFiles) {
    const src = path.join(SHARED, rel);
    const dest = path.join(destDir, rel);
    if (fs.lstatSync(src).isSymbolicLink()) fail(theme, `_shared/${rel} 不能是符号链接`);
    if (!fs.existsSync(dest)) fail(theme, `src/_colophon/${rel} 缺失，请运行 pnpm sync:kit`);
    if (fs.lstatSync(dest).isSymbolicLink()) fail(theme, `src/_colophon/${rel} 不能是符号链接`);
    if (!fs.readFileSync(src).equals(fs.readFileSync(dest))) {
      fail(theme, `src/_colophon/${rel} 与 _shared/${rel} 不一致，请运行 pnpm sync:kit`);
    }
  }
  for (const rel of destFiles) {
    if (!sharedFiles.includes(rel)) fail(theme, `src/_colophon/${rel} 是多余文件，请运行 pnpm sync:kit`);
  }
}

function stripTags(html) {
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function jsonLdType(html) {
  const match = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]);
    return typeof parsed?.["@type"] === "string" ? parsed["@type"] : null;
  } catch {
    return null;
  }
}

function readLinkRel(html, rel) {
  for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
    const relMatch = tag[0].match(/\brel="([^"]+)"/i);
    if (!relMatch) continue;
    if (!relMatch[1].split(/\s+/).includes(rel)) continue;
    const href = tag[0].match(/\bhref="([^"]*)"/i)?.[1];
    return href ?? null;
  }
  return null;
}

function extractDataLink(html, key) {
  const tag = html.match(new RegExp(`<a\\b[^>]*\\bdata-content-link="${key}"[^>]*>`, "i"))?.[0];
  if (!tag) return null;
  return tag.match(/\bhref="([^"]*)"/i)?.[1] ?? null;
}

function extractDataCount(html, key) {
  const match = html.match(
    new RegExp(`<([a-z0-9]+)\\b[^>]*\\bdata-count="${key}"[^>]*>([\\s\\S]*?)<\\/\\1>`, "i"),
  );
  return match ? stripTags(match[2]) : null;
}

function extractSearchPayload(html) {
  const match = html.match(/<script\b[^>]*\bdata-colophon-search-index\b[^>]*>([\s\S]*?)<\/script>/i);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function findShareRoot(html) {
  return html.match(/<[^>]*\bdata-colophon-share\b[^>]*>/i)?.[0] ?? "";
}

function findGithubCard(html, repo) {
  const escaped = repo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(new RegExp(`<a\\b[^>]*\\bdata-repo="${escaped}"[^>]*>[\\s\\S]*?<\\/a>`, "i"));
  return match?.[0] ?? "";
}

function anchorAttrs(html, mode = "all") {
  const out = [];
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = match[1] ?? "";
    const tag = `<a${attrs}>`;
    const href = attrs.match(/\bhref="([^"]*)"/i)?.[1] ?? "";
    const ariaCurrent = attrs.match(/\baria-current="([^"]*)"/i)?.[1] ?? "";
    if (mode === "current" && ariaCurrent !== "page") continue;
    out.push({ href, ariaCurrent, tag, text: stripTags(match[2] ?? "") });
  }
  return out;
}

function countAnchors(html, href) {
  return anchorAttrs(html).filter((item) => item.href === href).length;
}

function hasAnchor(html, href, { requireCurrent = false } = {}) {
  const mode = requireCurrent ? "current" : "all";
  return anchorAttrs(html, mode).some((item) => item.href === href);
}

function noteNavLabel(lang) {
  const key = String(lang || "").toLowerCase();
  if (key === "zh_tw" || key === "zh_hk") return "小箋";
  if (key.startsWith("zh")) return "小笺";
  if (key === "ko") return "노트";
  if (key === "ja") return "メモ";
  return "Notes";
}

function hasLocalizedNoteNav(html, href, label, { requireCurrent = false } = {}) {
  return anchorAttrs(html, requireCurrent ? "current" : "all").some(
    (item) =>
      item.href === href &&
      !/\bdata-content-link=/.test(item.tag) &&
      item.text.includes(label),
  );
}

function noteHeatmapCellTag(html, date) {
  return html.match(new RegExp(`<a\\b[^>]*\\bdata-notes-day="${date}"[^>]*>`, "i"))?.[0] ?? "";
}

function noteHeatmapLegendLevels(html) {
  const levels = [];
  for (const match of html.matchAll(/<span\b[^>]*\bclass="[^"]*\bnotes-heatmap__legend-cell\b[^"]*"[^>]*>/gi)) {
    const level = match[0].match(/\bdata-note-level="([^"]*)"/i)?.[1];
    if (level !== undefined) levels.push(level);
  }
  return levels;
}

function expectedHeatmapMonthLabel(monthKey, lang) {
  const month = Number(monthKey.slice(5, 7));
  return String(lang || "").toLowerCase().startsWith("zh") ? `${month}月` : EN_MONTHS_SHORT[month - 1];
}

function addLocalDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function localDateKey(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function countSourceEntries(dir, skipDrafts = true) {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    const source = fs.readFileSync(path.join(dir, entry.name), "utf8");
    const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
    if (/^\s*translationOf:\s*\S+/m.test(frontmatter)) continue;
    if (skipDrafts) {
      if (/^\s*draft:\s*true\s*$/m.test(frontmatter)) continue;
    }
    count += 1;
  }
  return count;
}

/** 统计现有小笺（starter）各日期的条数，用于 fixture 同一天计数时不与 starter 冲突 */
function countNoteDates(dir) {
  const counts = new Map();
  if (!fs.existsSync(dir)) return counts;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    const source = fs.readFileSync(path.join(dir, entry.name), "utf8");
    const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
    const match = frontmatter.match(/^date:\s*(?:"(\d{4}-\d{2}-\d{2})"|'(\d{4}-\d{2}-\d{2})'|(\d{4}-\d{2}-\d{2}))\s*(?:#.*)?$/m);
    if (!match) continue;
    const date = match[1] ?? match[2] ?? match[3];
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return counts;
}

function expectedProjectPeriod(start, end, lang) {
  const zh = String(lang).toLowerCase().startsWith("zh");
  const formatMonth = (value) =>
    zh
      ? value.replace("-", ".")
      : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}`;
  const month = formatMonth(start);
  if (end === "present") {
    if (!zh) return `${month} — Present`;
    return String(lang).toLowerCase() === "zh_tw" ? `${month} — 迄今` : `${month} — 至今`;
  }
  return `${month} — ${formatMonth(end)}`;
}

function expectedSearchLabels(lang) {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) {
    return { search: "搜尋文章與作品", placeholder: "搜尋文章與作品…", results: "筆結果", noResults: "找不到符合的內容。", clear: "清除搜尋", close: "關閉搜尋" };
  }
  if (key.startsWith("zh")) {
    return { search: "搜索文章与作品", placeholder: "搜索文章与作品…", results: "条结果", noResults: "没有找到匹配的内容。", clear: "清除搜索", close: "关闭搜索" };
  }
  if (key.startsWith("ko")) {
    return { search: "글과 작품 검색", placeholder: "글과 작품 검색…", results: "개의 결과", noResults: "일치하는 내용이 없습니다.", clear: "검색 지우기", close: "검색 닫기" };
  }
  if (key.startsWith("ja")) {
    return { search: "記事と作品を検索", placeholder: "記事と作品を検索…", results: "件の結果", noResults: "一致する内容が見つかりません。", clear: "検索をクリア", close: "検索を閉じる" };
  }
  return { search: "Search posts and projects", placeholder: "Search posts and projects…", results: "results", noResults: "No matching content found.", clear: "Clear search", close: "Close search" };
}

function expectedShareLabels(lang) {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) {
    return { share: "分享", copyLink: "複製連結", copied: "已複製連結", copyFailed: "複製失敗，請手動選取連結。", qrLabel: "目前頁面的 QR Code", linkLabel: "目前頁面網址", nativeShare: "系統分享", qrFailed: "QR Code 產生失敗，仍可複製連結。" };
  }
  if (key.startsWith("zh")) {
    return { share: "分享", copyLink: "复制链接", copied: "已复制链接", copyFailed: "复制失败，请手动选择链接。", qrLabel: "当前页面的二维码", linkLabel: "当前页面链接", nativeShare: "系统分享", qrFailed: "二维码生成失败，仍可复制链接。" };
  }
  if (key.startsWith("ko")) {
    return { share: "공유", copyLink: "링크 복사", copied: "링크를 복사했습니다", copyFailed: "복사하지 못했습니다. 링크를 직접 선택해 주세요.", qrLabel: "현재 페이지 QR 코드", linkLabel: "현재 페이지 주소", nativeShare: "시스템 공유", qrFailed: "QR 코드를 만들지 못했습니다. 링크는 복사할 수 있습니다." };
  }
  if (key.startsWith("ja")) {
    return { share: "共有", copyLink: "リンクをコピー", copied: "リンクをコピーしました", copyFailed: "コピーできませんでした。リンクを選択してください。", qrLabel: "このページの QR コード", linkLabel: "このページの URL", nativeShare: "システム共有", qrFailed: "QR コードを生成できませんでした。リンクはコピーできます。" };
  }
  return { share: "Share", copyLink: "Copy link", copied: "Link copied", copyFailed: "Copy failed — select the link manually.", qrLabel: "QR code for this page", linkLabel: "Page URL", nativeShare: "System share", qrFailed: "Could not generate the QR code. You can still copy the link." };
}

function expectedGithubLoading(lang) {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) return "正在載入儲存庫…";
  if (key.startsWith("zh")) return "正在加载仓库…";
  if (key.startsWith("ko")) return "저장소를 불러오는 중…";
  if (key.startsWith("ja")) return "リポジトリを読み込み中…";
  return "Loading repository…";
}

function parsePairs(source) {
  const entries = {};
  const re = /^\s*([A-Za-z0-9_]+)\s*:\s*\[\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*,?\s*\]/gm;
  let match;
  while ((match = re.exec(source))) entries[match[1]] = [match[2], match[3]];
  return entries;
}

function assertI18n(theme, themeDir) {
  const sharedI18n = fs.readFileSync(path.join(SHARED, "i18n.ts"), "utf8");
  const core = parsePairs(sharedI18n);
  warnOrFail(theme, Object.keys(core).length >= 20, "_shared/i18n.ts 字典骨架过少");
  for (const [key, pair] of Object.entries(core)) {
    warnOrFail(theme, pair[0].trim() && pair[1].trim(), `_shared/i18n.ts 键 ${key} 缺少 zh_CN 或 en 文案`);
  }
  const themeI18nPath = path.join(themeDir, "src/i18n.ts");
  if (fs.existsSync(themeI18nPath)) {
    const source = fs.readFileSync(themeI18nPath, "utf8");
    warnOrFail(theme, source.includes("_colophon/i18n") && source.includes("createI18n"), "src/i18n.ts 必须使用 _colophon/i18n 的 createI18n");
    const dictStart = source.indexOf("const dict = {");
    const dictEnd = Math.max(source.indexOf("} as const;", dictStart), source.indexOf("} as const", dictStart));
    const themeKeys = new Set();
    if (dictStart >= 0 && dictEnd > dictStart) {
      // Ensure every theme-owned key is a complete [zh_CN, en] pair.
      const lines = source.slice(dictStart, dictEnd).split(/\r?\n/);
      for (const line of lines) {
        const m = line.match(/^\s*([A-Za-z0-9_]+)\s*:\s*\[(.*)\]/);
        if (!m) continue;
        themeKeys.add(m[1]);
        const quoted = [...m[2].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]);
        warnOrFail(theme, quoted.length === 2 && quoted[0].trim() && quoted[1].trim(), `i18n 键 ${m[1]} 的 zh_CN / en 不完整`);
      }
    }
    // Every literal t("key") call must resolve in CORE_DICT or the theme dictionary (catches raw keys like "pagination").
    const coreKeys = new Set(Object.keys(core));
    for (const rel of relList(path.join(themeDir, "src"))) {
      if (!/\.(?:astro|ts|tsx|js|mjs)$/.test(rel) || rel.startsWith("_colophon/")) continue;
      const fileSource = fs.readFileSync(path.join(themeDir, "src", rel), "utf8");
      for (const call of fileSource.matchAll(/\bt\(\s*["']([A-Za-z0-9_]+)["']\s*\)/g)) {
        const key = call[1];
        warnOrFail(theme, coreKeys.has(key) || themeKeys.has(key), `${rel} 调用了未定义的 i18n key：${key}`);
      }
    }
  } else {
    // Fuwari-style dictionary files
    const translationPath = path.join(themeDir, "src/i18n/translation.ts");
    warnOrFail(theme, fs.existsSync(translationPath), "缺少 src/i18n.ts 或 src/i18n/translation.ts");
    const translation = fs.readFileSync(translationPath, "utf8");
    warnOrFail(theme, translation.includes("_colophon/i18n") && translation.includes("createI18n"), "src/i18n/translation.ts 必须使用 _colophon/i18n 的 createI18n");
    const keyPath = path.join(themeDir, "src/i18n/i18nKey.ts");
    warnOrFail(theme, fs.existsSync(keyPath), "缺少 src/i18n/i18nKey.ts");
    const keys = [...fs.readFileSync(keyPath, "utf8").matchAll(/^\s*([A-Za-z0-9_]+)\s*=\s*"([^"]+)"/gm)].map((m) => m[1]);
    for (const lang of ["en", "zh_CN"]) {
      const file = path.join(themeDir, `src/i18n/languages/${lang}.ts`);
      warnOrFail(theme, fs.existsSync(file), `缺少 src/i18n/languages/${lang}.ts`);
      const source = fs.readFileSync(file, "utf8");
      for (const key of keys) {
        const re = new RegExp(`\\[Key\\.${key}\\]:\\s*"([^"]*)"`);
        const m = source.match(re);
        warnOrFail(theme, !!m && m[1].trim() !== "", `${lang}.ts 缺少键 ${key} 或文案为空`);
      }
    }
  }
}

function findLegacyNotesRegex(dir, base = dir) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".astro", ".build", "dist", "node_modules"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findLegacyNotesRegex(full, base);
      if (found) return found;
    } else if (/\.(?:astro|ts|tsx|js|mjs)$/.test(entry.name)) {
      const source = fs.readFileSync(full, "utf8");
      // 旧写法会把 /tags/notes/、/posts/notes/ 误判成小笺页。
      if (/isNotesPage\s*=\s*\//.test(source)) return path.relative(base, full).split(path.sep).join("/");
    }
  }
  return null;
}

function staticChecks(theme, themeDir) {
  const manifestPath = path.join(themeDir, ".site.json");
  warnOrFail(theme, fs.existsSync(manifestPath), "缺少 .site.json");
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch {
    fail(theme, ".site.json 不是合法 JSON");
  }
  for (const key of ["id", "name", "build", "content", "postFields", "projectFields", "languages", "options", "routes", "capabilities"]) {
    warnOrFail(theme, manifest[key] !== undefined, `.site.json 缺少字段 ${key}`);
  }
  warnOrFail(theme, manifest.id === theme, `.site.json#id (${manifest.id}) 与目录名 (${theme}) 不一致`);
  const themeLicensePath = path.join(themeDir, "LICENSE");
  warnOrFail(theme, fs.existsSync(themeLicensePath), "缺少主题 LICENSE");
  const themeLicense = normalizeLicenseText(fs.readFileSync(themeLicensePath, "utf8"));
  warnOrFail(
    theme,
    themeLicense === `MIT License\n\nCopyright (c) 2026 Colophon contributors\n\n${MIT_LICENSE_BODY}`,
    "主题 LICENSE 必须是带 Copyright (c) 2026 Colophon contributors 版权行的完整 MIT 许可",
  );
  const gitignorePath = path.join(themeDir, ".gitignore");
  const gitignoreLines = fs.existsSync(gitignorePath)
    ? fs.readFileSync(gitignorePath, "utf8").split(/\r?\n/).map((line) => line.trim())
    : [];
  for (const pattern of [".env", ".env.*", ".DS_Store", "*.log", ".build/", ".colophon-build.lock"]) {
    warnOrFail(theme, gitignoreLines.includes(pattern), `.gitignore 缺少 ${pattern}（覆盖骨架后会丢失密钥或本地产物保护）`);
  }
  const legacyNotesFile = findLegacyNotesRegex(path.join(themeDir, "src"));
  warnOrFail(
    theme,
    legacyNotesFile === null,
    `${legacyNotesFile} 仍使用旧 isNotesPage 正则；请改用 isNoteNavActive(noteHref(...))，避免误判 /tags/notes/ 或 /posts/notes/`,
  );
  if (theme !== "template") {
    const upstreamLicensePath = path.join(themeDir, "LICENSE.upstream");
    warnOrFail(theme, fs.existsSync(upstreamLicensePath), "缺少 LICENSE.upstream（上游 MIT 版权与许可全文）");
    const upstreamLicense = normalizeLicenseText(fs.readFileSync(upstreamLicensePath, "utf8"));
    const firstBreak = upstreamLicense.indexOf("\n");
    const firstLine = firstBreak >= 0 ? upstreamLicense.slice(0, firstBreak) : upstreamLicense;
    const remainder = firstBreak >= 0 ? upstreamLicense.slice(firstBreak + 1) : "";
    const marker = `\n\n${MIT_LICENSE_BODY}`;
    let upstreamHeaderOk = false;
    if (remainder.endsWith(marker)) {
      const headerLines = remainder.slice(0, -marker.length).split("\n");
      upstreamHeaderOk =
        headerLines[0] === "" &&
        headerLines[1] === "MIT License" &&
        headerLines[2] === "" &&
        headerLines.length >= 4 &&
        headerLines
          .slice(3)
          .every((line) => /^Copyright \(c\) \d{4} .+$/.test(line) && !/^Copyright \(c\) \d{4} Colophon contributors$/.test(line));
    }
    const registryEntry = (THEME_REGISTRY.themes ?? []).find((entry) => entry.id === theme);
    const expectedUpstream = typeof registryEntry?.upstream === "string" ? registryEntry.upstream.trim() : "";
    warnOrFail(
      theme,
      /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(expectedUpstream),
      `themes.json 缺少 ${theme} 的 upstream 仓库映射`,
    );
    warnOrFail(
      theme,
      /.+/.test(expectedUpstream) && firstLine === `Upstream theme: ${expectedUpstream}`,
      `LICENSE.upstream 首行必须与 themes.json#upstream 一致（Upstream theme: ${expectedUpstream || "https://github.com/<owner>/<repo>"}）`,
    );
    warnOrFail(
      theme,
      upstreamHeaderOk,
      "LICENSE.upstream 必须保留上游版权声明与完整 MIT 许可全文（MIT License + 版权行 + 标准 MIT 正文）",
    );
  }
  const requiredOfl = {
    starfolio: ["OFL-Outfit.txt", "OFL-GeistMono.txt"],
    sphere: ["OFL-AtkinsonHyperlegible.txt"],
    whono: ["OFL-LXGW-WenKai-Lite.txt", "OFL-NotoSerifSC.txt"],
  };
  for (const file of requiredOfl[theme] ?? []) {
    warnOrFail(theme, fs.existsSync(path.join(themeDir, file)), `缺少字体许可文件 ${file}`);
  }

  warnOrFail(theme, ["npm", "pnpm", "bun"].includes(manifest.build?.packageManager), ".site.json#build.packageManager 无效");
  warnOrFail(theme, !!manifest.build?.command && !!manifest.build?.output, ".site.json#build 缺少 command/output");
  warnOrFail(theme, Array.isArray(manifest.languages) && manifest.languages.includes("zh_CN") && manifest.languages.includes("en"), "languages 必须至少包含 zh_CN 与 en");
  warnOrFail(
    theme,
    Array.isArray(manifest.languages) &&
      manifest.languages.length === new Set(manifest.languages).size &&
      manifest.languages.every((code) => typeof code === "string" && /^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(code)),
    ".site.json#languages 包含重复或非法语言代码（应形如 zh_CN、en、ko）",
  );
  warnOrFail(theme, Array.isArray(manifest.routes), "routes 必须是数组");
  const routePaths = manifest.routes.map((r) => r.path);
  for (const required of ["/", "/archive/", "/tags/", "/projects/", "/about/", "/notes/"]) {
    warnOrFail(theme, routePaths.includes(required), `routes 缺少必需路由 ${required}`);
  }
  const notesDirDeclared = manifest.content?.notes;
  warnOrFail(
    theme,
    notesDirDeclared === "src/content/notes",
    '.site.json#content.notes 必须为 "src/content/notes"（小笺固定内容目录）',
  );
  warnOrFail(theme, manifest.capabilities && typeof manifest.capabilities === "object", "capabilities 必须是对象");
  warnOrFail(theme, typeof manifest.capabilities?.catalog === "number", "capabilities.catalog 必须是数字");
  warnOrFail(theme, Array.isArray(manifest.capabilities?.provides), "capabilities.provides 必须是数组");
  const catalogEntries = Array.isArray(CAPABILITY_CATALOG.capabilities) ? CAPABILITY_CATALOG.capabilities : [];
  warnOrFail(theme, catalogEntries.length > 0, "capabilities.json 必须包含非空 capabilities 数组");
  const catalogKeys = new Set();
  let catalogFloors = 0;
  for (const entry of catalogEntries) {
    const validObject = typeof entry === "object" && entry !== null && !Array.isArray(entry);
    warnOrFail(theme, validObject, "capabilities.json 条目必须是对象");
    if (!validObject) continue;
    const keyOk = typeof entry.key === "string" && entry.key.trim().length > 0;
    warnOrFail(theme, keyOk, "capabilities.json 条目的 key 必须是非空字符串");
    if (keyOk) {
      warnOrFail(theme, !catalogKeys.has(entry.key), `capabilities.json 存在重复 key：${entry.key}`);
      catalogKeys.add(entry.key);
    }
    for (const field of ["label", "labelEn", "description", "descriptionEn"]) {
      warnOrFail(theme, typeof entry[field] === "string" && entry[field].trim().length > 0, `capabilities.json 条目 ${entry.key ?? "?"} 的 ${field} 必须是非空字符串`);
    }
    warnOrFail(theme, entry.tier === "floor" || entry.tier === "extra", `capabilities.json 条目 ${entry.key ?? "?"} 的 tier 必须是 floor 或 extra`);
    if (entry.tier === "floor") catalogFloors += 1;
  }
  warnOrFail(theme, catalogFloors > 0, "capabilities.json 至少需要一项 tier=floor 的地板能力");
  const provided = new Set(manifest.capabilities.provides);
  warnOrFail(theme, provided.has("katex"), "capabilities.provides 缺少 katex（KaTeX 为基础能力）");
  warnOrFail(theme, provided.has("notes"), "capabilities.provides 缺少 notes（0.4 起小笺是所有主题的地板能力）");
  warnOrFail(theme, provided.has("projects.detail"), "capabilities.provides 缺少 projects.detail（作品详情页与 Markdown 正文是所有主题的地板能力）");
  for (const cap of ["search", "share", "github.cards"]) {
    warnOrFail(theme, provided.has(cap), `capabilities.provides 缺少 ${cap}（0.6.1 共享主题地板能力）`);
  }
  for (const key of provided) {
    warnOrFail(theme, CAPABILITY_MAP.has(key), `capabilities.provides 包含未在 capabilities.json 登记的能力：${key}`);
  }
  for (const entry of CAPABILITY_CATALOG.capabilities ?? []) {
    if (entry.tier === "floor") {
      warnOrFail(theme, provided.has(entry.key), `capabilities.provides 缺少地板能力 ${entry.key}（capabilities.json tier=floor）`);
    }
  }
  if (theme !== "template") {
    const registryTheme = (THEME_REGISTRY.themes ?? []).find((entry) => entry.id === manifest.id);
    warnOrFail(theme, !!registryTheme, `themes.json 缺少主题 ${manifest.id} 的注册条目`);
    if (registryTheme) {
      warnOrFail(theme, registryTheme.dir === `themes/${theme}`, `themes.json 中 ${manifest.id} 的 dir 应为 themes/${theme}`);
      warnOrFail(theme, typeof registryTheme.role === "string" && registryTheme.role.length > 0, `themes.json 中 ${manifest.id} 缺中文定位标签 role`);
      warnOrFail(theme, typeof registryTheme.roleEn === "string" && registryTheme.roleEn.length > 0, `themes.json 中 ${manifest.id} 缺英文定位标签 roleEn`);
      warnOrFail(
        theme,
        typeof registryTheme.description === "string" && registryTheme.description.trim().length > 0,
        `themes.json 中 ${manifest.id} 缺 description`,
      );
      warnOrFail(
        theme,
        typeof registryTheme.descriptionEn === "string" && registryTheme.descriptionEn.trim().length > 0,
        `themes.json 中 ${manifest.id} 缺 descriptionEn`,
      );
      warnOrFail(
        theme,
        typeof registryTheme.demo === "string" && /^https:\/\//.test(registryTheme.demo),
        `themes.json 中 ${manifest.id} 缺 https demo 地址`,
      );
      if (manifest.description !== undefined) {
        warnOrFail(theme, manifest.description === registryTheme.description, `themes.json 与 ${manifest.id} 的 description 不一致`);
      }
      if (manifest.descriptionEn !== undefined) {
        warnOrFail(theme, manifest.descriptionEn === registryTheme.descriptionEn, `themes.json 与 ${manifest.id} 的 descriptionEn 不一致`);
      }
      if (registryTheme.descriptionEn === undefined) {
        warnOrFail(theme, false, `themes.json 中 ${manifest.id} 的 descriptionEn 必须补齐`);
      }
      const registryCaps = Array.isArray(registryTheme.capabilities) ? [...registryTheme.capabilities].sort() : [];
      const manifestCaps = [...provided].sort();
      warnOrFail(theme, JSON.stringify(registryCaps) === JSON.stringify(manifestCaps), `themes.json 中 ${manifest.id} 的 capabilities 与 .site.json#capabilities.provides 不一致`);
    }
  } else {
    warnOrFail(theme, !(THEME_REGISTRY.themes ?? []).some((entry) => entry.id === "template"), "themes.json 不得包含 template");
  }
  const notesSourceFiles = relList(path.join(themeDir, "src/pages"));
  warnOrFail(
    theme,
    notesSourceFiles.some((rel) => /^notes(?:\/index)?\.astro$/.test(rel)),
    "缺少小笺页面文件 src/pages/notes/index.astro",
  );
  warnOrFail(
    theme,
    !notesSourceFiles.some((rel) => /^notes\/tag\//.test(rel)) &&
      !fs.existsSync(path.join(themeDir, "src/pages/notes/tag")),
    "小笺不支持标签，不应存在 src/pages/notes/tag/ 页面",
  );
  const declaredNotesDir = path.join(themeDir, String(notesDirDeclared ?? "src/content/notes").replace(/^\/+/, ""));
  warnOrFail(
    theme,
    fs.existsSync(declaredNotesDir) && countSourceEntries(declaredNotesDir, false) >= 1,
    ".site.json#content.notes 声明的目录里缺少示例小笺（至少一条 *.md）",
  );
  const katexOption = (manifest.options ?? []).find((option) => option.key === "features.katex");
  warnOrFail(theme, !!katexOption, ".site.json#options 缺少 features.katex（KaTeX 为基础能力）");
  if (katexOption) {
    warnOrFail(theme, katexOption.type === "boolean", "option features.katex 的 type 应为 boolean");
    warnOrFail(theme, katexOption.default === true, "option features.katex 的 default 应为 true");
    warnOrFail(theme, katexOption.requires === "katex", 'option features.katex 必须声明 requires: "katex"');
  }
  // Capability declarations must be backed by a real, visible theme option.
  const themeColorOption = (manifest.options ?? []).find((option) => option.key === "themeColorHue");
  if (provided.has("themeColor")) {
    warnOrFail(theme, !!themeColorOption, "capabilities.provides 声明了 themeColor，但 options 缺少 themeColorHue");
    if (themeColorOption) {
      warnOrFail(theme, themeColorOption.type === "number", "option themeColorHue 的 type 应为 number");
      warnOrFail(theme, themeColorOption.requires === "themeColor", 'option themeColorHue 必须声明 requires: "themeColor"');
    }
  } else {
    warnOrFail(theme, !themeColorOption, "声明了 themeColorHue 选项但未声明 themeColor 能力；没有可见主色效果的主题不应暴露主题色选项");
  }
  const siteJsonPath = path.join(themeDir, "src/data/site.json");
  warnOrFail(theme, fs.existsSync(siteJsonPath), "缺少 src/data/site.json");
  let siteJson;
  try {
    siteJson = JSON.parse(fs.readFileSync(siteJsonPath, "utf8"));
  } catch {
    fail(theme, "src/data/site.json 不是合法 JSON");
  }
  warnOrFail(theme, siteJson?.features?.katex === true, "src/data/site.json#features.katex 默认必须为 true（KaTeX 为基础能力）");
  for (const option of manifest.options ?? []) {
    warnOrFail(theme, typeof option.key === "string" && option.key, "option 缺少 key");
    warnOrFail(
      theme,
      ["number", "string", "boolean", "select", "image"].includes(option.type),
      `option ${option.key} 类型无效`,
    );
    if (option.type === "select") {
      warnOrFail(theme, Array.isArray(option.choices) && option.choices.length > 0, `option ${option.key} 是 select 但缺少 choices`);
      const allowed = option.choices.map((choice) => choice?.value);
      warnOrFail(
        theme,
        typeof option.default === "string" && allowed.includes(option.default),
        `option ${option.key} 的默认值不在 choices 内`,
      );
    }
    if (option.type === "image") {
      warnOrFail(theme, typeof option.default === "string", `option ${option.key} 是 image 但 default 不是字符串`);
    }
    if (option.requires) {
      warnOrFail(theme, provided.has(option.requires), `option ${option.key} 依赖能力 ${option.requires}，但 capabilities.provides 未声明`);
    }
  }

  const requiredFiles = [
    ["src/pages/archive.astro", "src/pages/archive/index.astro"],
    ["src/pages/about.astro", "src/pages/about/index.astro"],
    ["src/pages/projects.astro", "src/pages/projects/index.astro"],
    ["src/pages/projects/[...slug].astro"],
    ["src/pages/tags.astro", "src/pages/tags/index.astro"],
    ["src/pages/404.astro"],
    ["src/pages/rss.xml.ts"],
    ["src/pages/robots.txt.ts", "astro.config.ts", "astro.config.mjs"],
    ["src/pages/posts/[...slug].astro"],
  ];
  for (const alternatives of requiredFiles) {
    const found = alternatives.find((rel) => fs.existsSync(path.join(themeDir, rel)));
    warnOrFail(theme, !!found, `缺少必需页面文件：${alternatives.join(" 或 ")}`);
  }
  const projectDetailFile = path.join(themeDir, "src/pages/projects/[...slug].astro");
  warnOrFail(
    theme,
    /(render\s*\(|Content\b|ArticleBottomLayout|Markdown)/.test(
      fs.readFileSync(projectDetailFile, "utf8"),
    ),
    "src/pages/projects/[...slug].astro 必须渲染作品 Markdown 正文",
  );
  for (const field of ["title", "cover", "link", "description", "order", "start", "end"]) {
    warnOrFail(
      theme,
      Array.isArray(manifest.projectFields) && manifest.projectFields.includes(field),
      `.site.json#projectFields 缺少 ${field}`,
    );
  }
  const archiveFile = ["src/pages/archive.astro", "src/pages/archive/index.astro"].map((r) => path.join(themeDir, r)).find((p) => fs.existsSync(p));
  warnOrFail(theme, fs.readFileSync(archiveFile, "utf8").includes("data-timeline"), `${path.relative(themeDir, archiveFile)} 缺少文章/作品时间线标记`);

  const aboutFile = ["src/pages/about.astro", "src/pages/about/index.astro"].map((r) => path.join(themeDir, r)).find((p) => fs.existsSync(p));
  const aboutSource = fs.readFileSync(aboutFile, "utf8");
  warnOrFail(
    theme,
    /["']spec["']/.test(aboutSource) && /about/.test(aboutSource) && /(render|Content)/.test(aboutSource),
    `${path.relative(themeDir, aboutFile)} 必须读取 src/content/spec/about.md，不能写死文案`,
  );

  assertSync(theme, themeDir);
  assertI18n(theme, themeDir);
  return manifest;
}

function runBuild(theme, themeDir, manifest, env) {
  const timeout = Number(env.COLOPHON_CHECK_BUILD_TIMEOUT_MS || process.env.COLOPHON_CHECK_BUILD_TIMEOUT_MS || 180000);
  const result = spawnSync(manifest.build.command, {
    cwd: themeDir,
    shell: true,
    encoding: "utf8",
    timeout: Number.isFinite(timeout) && timeout > 0 ? timeout : 180000,
    killSignal: "SIGKILL",
    env: {
      ...process.env,
      COLOPHON_GITHUB_CARDS: JSON.stringify(fixtureGithubCards),
      ...env,
    },
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error || result.signal) {
    fail(
      theme,
      `构建未完成（${manifest.build.command}，BASE_PATH=${env.BASE_PATH}）：${result.error?.message ?? `signal ${result.signal}`}`,
    );
  }
  if (result.status !== 0) {
    const tail = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.split("\n").slice(-40).join("\n");
    fail(theme, `构建失败（${manifest.build.command}，BASE_PATH=${env.BASE_PATH}）：\n${tail}`);
  }
}

function walkHtml(dir) {
  return relList(dir).filter((f) => f.endsWith(".html"));
}

function checkHead(theme, file, label, { is404 = false, basePath = "/", expectedJsonLdType = "WebSite" } = {}) {
  const html = fs.readFileSync(file, "utf8");
  warnOrFail(theme, html.trimEnd().endsWith("</html>"), `${label}: 响应必须以 </html> 收尾`);
  warnOrFail(theme, /<link[^>]+rel="canonical"[^>]+href="https:\/\/[^"]+"/.test(html), `${label}: 缺少绝对 canonical`);
  const ld = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>/g) ?? [];
  warnOrFail(theme, ld.length === 1, `${label}: JSON-LD 数量应为 1，实际 ${ld.length}`);
  const actualLdType = jsonLdType(html);
  warnOrFail(
    theme,
    actualLdType === expectedJsonLdType,
    `${label}: JSON-LD @type 应为 ${expectedJsonLdType}，实际 ${actualLdType ?? "(无法解析)"}`,
  );
  const ogMatch = html.match(/property="og:image"\s+content="(https:\/\/[^"]+)"/);
  warnOrFail(theme, !!ogMatch, `${label}: 缺少绝对 og:image`);
  if (ogMatch && basePath !== "/") {
    warnOrFail(theme, ogMatch[1].includes(basePath.replace(/\/+$/, "") + "/"), `${label}: 子路径 og:image 未包含 ${basePath}`);
  }
  warnOrFail(theme, /name="theme-color"/.test(html), `${label}: 缺少 theme-color`);
  const credit = html.match(/<[^>]*\bdata-colophon-credit\b[^>]*>[\s\S]*?<\/[^>]+>/i)?.[0] ?? "";
  warnOrFail(
    theme,
    !!credit && /Powered by/i.test(credit) && /Colophon/.test(credit),
    `${label}: 缺少页脚 Powered by Colophon 品牌署名`,
  );
  const creditLink = credit.match(/<a\b[^>]*>[\s\S]*?<\/a>/i)?.[0] ?? "";
  warnOrFail(
    theme,
    !!creditLink &&
      /\bhref="https:\/\/colophonapp\.pages\.dev\/?"/i.test(creditLink) &&
      /\btarget="_blank"/i.test(creditLink) &&
      /\brel="noopener noreferrer"/i.test(creditLink) &&
      /Colophon/.test(creditLink),
    `${label}: Powered by Colophon 署名需要链接到 https://colophonapp.pages.dev/ 并带 target=_blank + rel="noopener noreferrer"`,
  );
  const h1 = html.match(/<h1(?:\s|>)/g) ?? [];
  warnOrFail(theme, h1.length === 1, `${label}: <h1> 数量应为 1，实际 ${h1.length}`);
  if (is404) {
    warnOrFail(
      theme,
      !/navigator\.languages?\b/.test(html) && !/location\.replace\s*\(/.test(html),
      `${label}: 404 页面不应包含语言重定向脚本`,
    );
  }
  return html;
}

function parseSwitcher(html) {
  const match = html.match(/<nav\b[^>]*data-colophon-language-switcher[^>]*>([\s\S]*?)<\/nav>/);
  if (!match) return null;
  const links = {};
  for (const tag of match[1].matchAll(/<a\b[^>]*>/g)) {
    const code = tag[0].match(/data-lang="([^"]+)"/)?.[1];
    const href = tag[0].match(/href="([^"]*)"/)?.[1];
    if (code && href) links[code] = href;
  }
  const current = [...match[1].matchAll(/<span\b[^>]*data-lang="([^"]+)"/g)].map((m) => m[1]);
  return { links, current, inner: match[1] };
}

function checkSwitcher(theme, html, label, { languages, defaultLang, currentLang, basePath, rest }) {
  const switcher = parseSwitcher(html);
  warnOrFail(theme, !!switcher, `${label}: 缺少 data-colophon-language-switcher`);
  warnOrFail(theme, switcher.current.includes(currentLang), `${label}: 当前语言 ${currentLang} 未标记为当前项`);
  const rootBase = basePath === "/" ? "/" : basePath.replace(/\/+$/, "") + "/";
  for (const lang of languages) {
    if (lang === currentLang) continue;
    const expected = `${rootBase}${lang === defaultLang ? "" : lang + "/"}${rest}`;
    const actual = switcher.links[lang];
    warnOrFail(theme, actual === expected, `${label}: 切换到 ${lang} 的链接应为 ${expected}，实际为 ${actual ?? "(缺失)"}`);
    if (actual) {
      warnOrFail(theme, !new RegExp(`/${lang}/${lang}/`).test(actual), `${label}: 切换到 ${lang} 的链接重复语言前缀 (${actual})`);
      if (basePath !== "/") {
        warnOrFail(
          theme,
          !actual.includes(`${basePath.replace(/^\//, "")}${lang}/${lang}/`),
          `${label}: 切换到 ${lang} 的链接重复 base (${actual})`,
        );
      }
    }
  }
}

function checkAlternates(theme, html, label, { languages, defaultLang, basePath, rest }) {
  const rootBase = basePath === "/" ? "/" : `${basePath.replace(/\/+$/, "")}/`;
  const links = [];
  for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = tag[0];
    if (!/\brel="alternate"/i.test(attrs)) continue;
    const hreflang = attrs.match(/\bhreflang="([^"]*)"/i)?.[1];
    if (!hreflang) continue;
    links.push({ hreflang, href: attrs.match(/\bhref="([^"]*)"/i)?.[1] ?? "" });
  }
  for (const lang of languages) {
    const hreflang = lang.replace(/_/g, "-");
    const expectedHref = `https://example.github.io${rootBase}${lang === defaultLang ? "" : `${lang}/`}${rest}`;
    const found = links.find((item) => item.hreflang.toLowerCase() === hreflang.toLowerCase());
    warnOrFail(theme, !!found, `${label}: 缺少 hreflang="${hreflang}" 的 alternate 链接`);
    if (!found) continue;
    warnOrFail(
      theme,
      found.href === expectedHref,
      `${label}: hreflang="${hreflang}" 应指向 ${expectedHref}，实际 ${found.href || "(缺失)"}`,
    );
    warnOrFail(
      theme,
      !new RegExp(`/${lang}/${lang}/`).test(found.href),
      `${label}: hreflang="${hreflang}" 重复语言前缀 ${found.href}`,
    );
    if (basePath !== "/") {
      const baseName = basePath.replace(/^\/+|\/+$/g, "");
      warnOrFail(
        theme,
        !found.href.includes(`/${baseName}/${baseName}/`),
        `${label}: hreflang="${hreflang}" 重复 base ${found.href}`,
      );
    }
  }
  const declared = new Set(languages.map((lang) => lang.replace(/_/g, "-").toLowerCase()));
  for (const link of links) {
    warnOrFail(theme, declared.has(link.hreflang.toLowerCase()), `${label}: 未声明的 hreflang="${link.hreflang}"`);
  }
}

function checkPagination(theme, themeDir, manifest, outDir, { basePath, expectedCounts }) {
  const defaultLang = manifest.languages[0] || "zh_CN";
  const rootBase = basePath === "/" ? "/" : `${basePath.replace(/\/+$/, "")}/`;
  const stripBase = basePath === "/" ? "/" : rootBase;
  const normalizeUrl = (value) => {
    const parsed = new URL(value);
    return `${parsed.origin}${parsed.pathname.replace(/\/?$/, "/")}`;
  };
  const parseNavUrl = (value, label) => {
    const parsed = new URL(value);
    warnOrFail(
      theme,
      parsed.protocol === "https:" && parsed.origin === "https://example.github.io",
      `${label}: 应为绝对地址，实际 ${value}`,
    );
    const pathname = parsed.pathname;
    const rel = pathname.startsWith(stripBase) ? pathname.slice(stripBase.length) : pathname.replace(/^\/+/, "");
    return { pathname, relFile: `${rel.replace(/\/+$/, "")}/index.html` };
  };
  const checkChain = (labelPrefix, lang, expectedPrefix, page1Html, expectedPages) => {
    warnOrFail(theme, !readLinkRel(page1Html, "prev"), `rel=prev: ${labelPrefix}[${lang}] 第一页不应输出 rel=prev`);
    warnOrFail(theme, jsonLdType(page1Html) === "WebSite", `${labelPrefix}[${lang}] 分页列表页 JSON-LD @type 应为 WebSite`);
    let currentHtml = page1Html;
    let currentCanonical = readLinkRel(currentHtml, "canonical") ?? "";
    warnOrFail(theme, !!currentCanonical, `${labelPrefix}[${lang}] 第 1 页缺少 canonical`);
    let pageNum = 1;
    let next = readLinkRel(currentHtml, "next");
    if (expectedPages > 1) {
      warnOrFail(theme, !!next, `rel=next: ${labelPrefix}[${lang}] 第 1 页缺少 rel=next`);
    }
    while (next) {
      if (pageNum >= 20) fail(theme, `rel=next: ${labelPrefix}[${lang}] 分页链超过 20 页`);
      const nextPage = pageNum + 1;
      const { pathname, relFile } = parseNavUrl(next, `rel=next: ${labelPrefix}[${lang}] 第 ${nextPage} 页`);
      warnOrFail(
        theme,
        pathname.startsWith(expectedPrefix),
        `rel=next: ${labelPrefix}[${lang}] href 未包含 base/语言前缀 ${expectedPrefix}，实际 ${pathname}`,
      );
      warnOrFail(theme, !pathname.includes("/en/en/"), `rel=next: ${labelPrefix}[${lang}] 重复语言前缀 ${pathname}`);
      if (basePath !== "/") {
        const baseName = basePath.replace(/^\/+|\/+$/g, "");
        warnOrFail(
          theme,
          !pathname.includes(`/${baseName}/${baseName}/`),
          `rel=next: ${labelPrefix}[${lang}] 重复 base ${pathname}`,
        );
      }
      const file = path.join(outDir, relFile);
      warnOrFail(theme, fs.existsSync(file), `rel=next: ${labelPrefix}[${lang}] 指向的第 ${nextPage} 页产物不存在（${relFile}）`);
      const html = fs.readFileSync(file, "utf8");
      const prev = readLinkRel(html, "prev");
      warnOrFail(theme, !!prev, `rel=prev: ${labelPrefix}[${lang}] 第 ${nextPage} 页缺少 rel=prev`);
      if (prev) {
        warnOrFail(
          theme,
          normalizeUrl(prev) === normalizeUrl(currentCanonical),
          `rel=prev: ${labelPrefix}[${lang}] 第 ${nextPage} 页应指回第 ${pageNum} 页 ${currentCanonical}，实际 ${prev}`,
        );
        const prevPath = new URL(prev).pathname;
        warnOrFail(
          theme,
          prevPath.startsWith(expectedPrefix),
          `rel=prev: ${labelPrefix}[${lang}] href 未包含 base/语言前缀 ${expectedPrefix}，实际 ${prev}`,
        );
        warnOrFail(theme, !prevPath.includes("/en/en/"), `rel=prev: ${labelPrefix}[${lang}] 重复语言前缀 ${prevPath}`);
      }
      warnOrFail(theme, jsonLdType(html) === "WebSite", `${labelPrefix}[${lang}] 第 ${nextPage} 页 JSON-LD @type 应为 WebSite`);
      pageNum = nextPage;
      currentHtml = html;
      currentCanonical = readLinkRel(html, "canonical") ?? currentCanonical;
      next = readLinkRel(html, "next");
    }
    warnOrFail(
      theme,
      pageNum === expectedPages,
      `${labelPrefix}[${lang}] 分页页数应为 ${expectedPages}（postsPerPage=1），实际 ${pageNum} 页`,
    );
  };
  const checkShell = (shell, lang) => {
    const prefixDir = shell === "default" ? "" : `${lang}/`;
    const expectedPrefix = `${rootBase}${shell === "default" ? "" : `${lang}/`}`;
    const candidates = [`${prefixDir}index.html`, `${prefixDir}posts/index.html`].filter((rel) =>
      fs.existsSync(path.join(outDir, rel)),
    );
    let page1Html = null;
    for (const rel of candidates) {
      const html = fs.readFileSync(path.join(outDir, rel), "utf8");
      if (readLinkRel(html, "next")) {
        page1Html = html;
        break;
      }
    }
    warnOrFail(
      theme,
      !!page1Html,
      `rel=next: 未找到分页列表页（候选 ${candidates.join(" / ") || "(无)"}；postsPerPage=1 时第一页应输出 rel=next）`,
    );
    checkChain("主列表 ", lang, expectedPrefix, page1Html, expectedCounts.posts);
  };
  const seenShells = [];
  for (const lang of manifest.languages) {
    checkShell(lang === defaultLang ? "default" : lang, lang);
    seenShells.push({ lang, shell: lang === defaultLang ? "default" : lang });
  }
  // Catchunresolved raw `pagination` key leaking into the nav aria-label.
  for (const { shell, lang } of seenShells) {
    const prefixDir = shell === "default" ? "" : `${lang}/`;
    for (const rel of [`${prefixDir}index.html`, `${prefixDir}posts/index.html`]) {
      const file = path.join(outDir, rel);
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, "utf8");
      warnOrFail(theme, !/aria-label=["']pagination["']/.test(html), `[${lang}] 分页导航 aria-label 仍是未翻译的原始 key pagination`);
    }
  }

  // Paginated tag routes (e.g. Cactus tags/[tag]/[...page].astro):
  // 2 injected fixture posts share tag `check`, postsPerPage=1 -> exactly 2 pages.
  const hasTagPagination = relList(path.join(themeDir, "src/pages")).some((rel) =>
    /(^|\/)tags\/.*\[\.\.\.page\]\.astro$/.test(rel),
  );
  if (hasTagPagination) {
    for (const { shell, lang } of seenShells) {
      const prefixDir = shell === "default" ? "" : `${lang}/`;
      const expectedPrefix = `${rootBase}${shell === "default" ? "" : `${lang}/`}`;
      const page1File = path.join(outDir, `${prefixDir}tags/check/index.html`);
      const page2File = path.join(outDir, `${prefixDir}tags/check/2/index.html`);
      warnOrFail(theme, fs.existsSync(page1File), `标签分页 [${lang}] 缺少 ${prefixDir}tags/check/index.html`);
      warnOrFail(theme, fs.existsSync(page2File), `标签分页 [${lang}] 缺少 ${prefixDir}tags/check/2/index.html`);
      const page1Html = fs.readFileSync(page1File, "utf8");
      const page2Html = fs.readFileSync(page2File, "utf8");
      checkChain(`标签 #check `, lang, expectedPrefix, page1Html, 2);
      const nextHref = readLinkRel(page1Html, "next");
      const expectedNext = `https://example.github.io${expectedPrefix}tags/check/2/`;
      warnOrFail(
        theme,
        !!nextHref && normalizeUrl(nextHref) === normalizeUrl(expectedNext),
        `标签分页 rel=next: [${lang}] 第 1 页应指向 ${expectedNext}，实际 ${nextHref ?? "(缺失)"}`,
      );
      warnOrFail(
        theme,
        !readLinkRel(page2Html, "next"),
        `标签分页 rel=next: [${lang}] 最后一页 tags/check/2 不应输出 rel=next`,
      );
    }
  }
}

function checkBuilt(theme, themeDir, manifest, { basePath, expectRoot, bannerAsset, shareAsset, expectedCounts }) {
  const outDir = path.join(themeDir, manifest.build.output || "dist");
  warnOrFail(theme, fs.existsSync(outDir), `构建输出目录不存在：${manifest.build.output}`);
  const packagePath = path.join(themeDir, "package.json");
  const packageText = fs.existsSync(packagePath) ? fs.readFileSync(packagePath, "utf8") : "";
  const buildConfigText = ["astro.config.mjs", "astro.config.ts"]
    .map((name) => path.join(themeDir, name))
    .filter((file) => fs.existsSync(file))
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  const sourceText = relList(path.join(themeDir, "src"))
    .filter((rel) => /\.(astro|ts|tsx|js|mjs|mdx)$/.test(rel))
    .map((rel) => fs.readFileSync(path.join(themeDir, "src", rel), "utf8"))
    .join("\n");
  const usesPagefind =
    fs.existsSync(path.join(outDir, "pagefind")) ||
    /pagefind/i.test(packageText) ||
    /pagefind/i.test(buildConfigText) ||
    /data-pagefind-body/.test(sourceText);

  const defaultLang = manifest.languages[0] || "zh_CN";
  const topics = ["", ...manifest.languages.filter((l) => l !== defaultLang).map((l) => `${l}/`)];
  const countHref = (html, href) => html.split(`href="${href}"`).length - 1;
  const assertShare = (html, label, expectedUrl, expectedLang) => {
    const rootTags = html.match(/<[^>]*\bdata-colophon-share\b[^>]*>/gi) || [];
    warnOrFail(theme, rootTags.length === 1, `${label}: 应恰好有一个 data-colophon-share 分享组件，实际 ${rootTags.length}`);
    const root = rootTags[0] || "";
    warnOrFail(
      theme,
      root.includes(`data-share-url="${expectedUrl}"`),
      `${label}: 分享组件 data-share-url 应为当前语言 canonical URL ${expectedUrl}，实际 ${root || "(缺失)"}`,
    );
    for (const needle of [
      "data-share-toggle",
      "data-share-panel",
      "data-share-url-input",
      "data-share-copy",
      "data-share-qr",
      "data-share-config",
    ]) {
      warnOrFail(theme, html.includes(needle), `${label}: 分享组件缺少 ${needle}`);
    }
    warnOrFail(theme, html.includes(`value="${expectedUrl}"`), `${label}: 分享链接输入框缺少当前语言 URL ${expectedUrl}`);
    const configMatch = html.match(/<script\b[^>]*\bdata-share-config\b[^>]*>([\s\S]*?)<\/script>/i);
    let configOk = false;
    if (configMatch) {
      try {
        const parsed = JSON.parse(configMatch[1]);
        const expectedLabels = expectedShareLabels(expectedLang);
        configOk =
          parsed?.url === expectedUrl &&
          parsed?.labels &&
          Object.entries(expectedLabels).every(([k, v]) => parsed.labels[k] === v);
      } catch {
        configOk = false;
      }
    }
    warnOrFail(theme, configOk, `${label}: 分享组件内嵌配置缺失、URL 不正确或未使用当前语言（${expectedLang}）本地化文案`);
  };
  const rootBasePath = basePath === "/" ? "/" : `${basePath.replace(/\/+$/, "")}/`;
  const checkInternalTarget = (label, kind, href) => {
    if (!href) {
      warnOrFail(theme, false, `${label}: 缺少 ${kind} 链接`);
      return;
    }
    let url;
    try {
      url = new URL(href);
    } catch {
      warnOrFail(theme, false, `${label}: ${kind} 不是合法绝对 URL：${href}`);
      return;
    }
    if (url.origin !== "https://example.github.io") return;
    const pathname = url.pathname;
    warnOrFail(
      theme,
      pathname.startsWith(rootBasePath),
      `${label}: ${kind} 链接不在站点根 base ${rootBasePath} 下：${href}`,
    );
    if (!pathname.startsWith(rootBasePath)) return;
    const relPath = pathname.slice(rootBasePath.length);
    const target = relPath === "" ? "index.html" : relPath.endsWith("/") ? `${relPath}index.html` : relPath;
    warnOrFail(theme, fs.existsSync(path.join(outDir, target)), `${label}: ${kind} 目标产物不存在：${href}（应为 ${target}）`);
  };
  const pageChecks = [
    ["index.html", "首页"],
    ["posts/" + fixtureName + "/index.html", "示例文章"],
    ["projects/index.html", "作品列表"],
    ["projects/" + fixtureProjectName + "/index.html", "作品详情"],
    ["projects/" + fixtureProjectNameB + "/index.html", "作品详情 B"],
    ["about/index.html", "关于页"],
    ["archive/index.html", "归档页"],
    ["tags/index.html", "标签索引"],
    ["notes/index.html", "小笺热力图页"],
    ["404.html", "404 页面"],
  ];

  const aboutSrc = fs.readFileSync(path.join(themeDir, "src/content/spec/about.md"), "utf8");
  const aboutPhrase = aboutSrc
    .replace(/^---[\s\S]*?---\s*/, "")
    .split(/\r?\n/)
    .map((l) => l.replace(/[`*_>#-]/g, "").trim())
    .find((l) => l.length >= 6) || "";
  let rootIndexHtml = "";
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    for (const [rel, label] of pageChecks) {
      const file = path.join(outDir, prefix + rel);
      if (!fs.existsSync(file)) fail(theme, `[${lang}] 缺少构建产物 ${prefix}${rel}（${label}）`);
      const is404 = rel === "404.html";
      const expectedJsonLdType = rel === `posts/${fixtureName}/index.html` ? "BlogPosting" : "WebSite";
      const html = checkHead(theme, file, `[${lang}] ${prefix}${rel}`, { is404, basePath, expectedJsonLdType });
      const restForPage = rel === "index.html" ? "" : rel === "404.html" ? "404.html" : rel.replace(/index\.html$/, "");
      checkAlternates(theme, html, `[${lang}] ${prefix}${rel}`, {
        languages: manifest.languages,
        defaultLang,
        basePath,
        rest: restForPage,
      });
      const canonicalHref = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1] ?? "";
      checkInternalTarget(`[${lang}] ${prefix}${rel}`, "canonical", canonicalHref);
      for (const altTag of html.matchAll(/<link\b[^>]*\brel="alternate"[^>]*\bhreflang="[^"]+"[^>]*>/gi)) {
        const altHref = altTag[0].match(/\bhref="([^"]+)"/i)?.[1] ?? "";
        checkInternalTarget(`[${lang}] ${prefix}${rel}`, "hreflang", altHref);
      }
      const sitemapLink = html.match(/<link[^>]+rel="sitemap"[^>]+href="([^"]+)"/i)?.[1] ?? "";
      const expectedSitemap = `https://example.github.io${rootBasePath}sitemap-index.xml`;
      warnOrFail(
        theme,
        sitemapLink === expectedSitemap,
        `[${lang}] ${prefix}${rel}: link rel=sitemap 应指向站点根 ${expectedSitemap}，实际 ${sitemapLink || "(缺失)"}`,
      );
      if (sitemapLink) checkInternalTarget(`[${lang}] ${prefix}${rel}`, "sitemap", sitemapLink);
      const skipAnchor = html.match(/<a\b[^>]*href="#([^"]+)"[^>]*>[\s\S]{0,120}?<\/a>/gi)?.find((tag) => /\b(skip|sr-only)\b/.test(tag) && !/data-colophon|data-content-link/.test(tag) && !/\bdata-.*code-copy/.test(tag));
      const skipTarget = skipAnchor?.match(/href="#([^"]+)"/i)?.[1] ?? "";
      warnOrFail(theme, !!skipTarget && new RegExp(`\\bid="${skipTarget.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(html), `[${lang}] ${prefix}${rel}: 缺少跳到主内容 skip link 或目标 #id`);
      if (rel === "index.html" && !prefix) rootIndexHtml = html;
      if (rel === "about/index.html") {
        if (lang === "en") {
          warnOrFail(theme, html.includes(fixtureAboutEn), `[en] 关于页没有渲染 src/content/spec/about.en.md 英文译文`);
          warnOrFail(theme, !html.includes(aboutPhrase), `[en] 关于页不应在已有英文译文时继续显示主语言正文`);
        } else {
          warnOrFail(theme, !!aboutPhrase && html.includes(aboutPhrase), `[${lang}] 关于页没有渲染 src/content/spec/about.md（找不到「${aboutPhrase}」）`);
        }
      }
      if (prefix) {
        warnOrFail(theme, html.includes("data-colophon-language-switcher"), `[${lang}] 页脚缺少语言切换器`);
      }
    }
    const indexHtml = fs.readFileSync(path.join(outDir, prefix + "index.html"), "utf8");
    const archivePageHtml = fs.readFileSync(path.join(outDir, prefix + "archive/index.html"), "utf8");
    warnOrFail(
      theme,
      !/<[^>]*\bdata-colophon-share\b/.test(indexHtml) && !/<[^>]*\bdata-colophon-share\b/.test(archivePageHtml),
      `[${lang}] 首页与归档页不应输出分享组件（仅文章 / 作品详情）`,
    );
    const expectedBaseForLang = `${rootBasePath}${prefix}`;
    const hasInlineSearch = /\bdata-colophon-search\b/.test(indexHtml);
    const searchPageRel = `${prefix}search/index.html`;
    if (!hasInlineSearch) {
      warnOrFail(
        theme,
        fs.existsSync(path.join(outDir, searchPageRel)),
        `[${lang}] 首页没有内嵌 data-colophon-search，且缺少 ${searchPageRel} 搜索页`,
      );
      warnOrFail(
        theme,
        hasAnchor(indexHtml, `${expectedBaseForLang}search/`),
        `[${lang}] 首页没有搜索表单，也没有指向 ${expectedBaseForLang}search/ 的搜索入口`,
      );
    }
    const searchHostHtml = hasInlineSearch
      ? indexHtml
      : fs.existsSync(path.join(outDir, searchPageRel))
        ? fs.readFileSync(path.join(outDir, searchPageRel), "utf8")
        : "";
    if (searchHostHtml) {
      warnOrFail(theme, /\bdata-colophon-search\b/.test(searchHostHtml), `[${lang}] 搜索入口缺少 data-colophon-search 共享搜索组件`);
      for (const needle of ["data-colophon-search-input", "data-colophon-search-results", "data-colophon-search-status", "data-colophon-search-clear", "data-colophon-search-index"]) {
        warnOrFail(theme, searchHostHtml.includes(needle), `[${lang}] 共享搜索组件缺少 ${needle}`);
      }
      const searchPayload = extractSearchPayload(searchHostHtml);
      warnOrFail(
        theme,
        !!searchPayload && Array.isArray(searchPayload.records) && searchPayload.labels && typeof searchPayload.labels.placeholder === "string",
        `[${lang}] 内嵌搜索索引数据缺失或无法解析`,
      );
      if (searchPayload && Array.isArray(searchPayload.records)) {
        const records = searchPayload.records;
        const expectedUrlBase = `https://example.github.io${expectedBaseForLang}`;
        const expectedPostUrl = `${expectedBaseForLang}posts/${fixtureName}/`;
        const expectedProjectUrl = `${expectedBaseForLang}projects/${fixtureProjectName}/`;
        const postRecord = records.find((r) => r?.url === expectedPostUrl);
        const projectRecord = records.find((r) => r?.url === expectedProjectUrl);
        const expectedPostTitle = lang === "en" ? fixtureTitleEn : lang === "ko" ? fixtureTitleKo : "Colophon Check Fixture";
        const expectedProjectTitle = lang === "en" ? fixtureProjectTitleEn : lang === "ko" ? fixtureProjectTitleKo : fixtureProjectTitle;
        const expectedPostBody = lang === "en" ? `${fixturePhrase}_EN_BODY` : lang === "ko" ? `${fixturePhrase}_KO_BODY` : `${fixturePhrase}_ADMONITION`;
        const expectedProjectBody = lang === "en" ? `${fixturePhrase}_EN_PROJECT_BODY` : lang === "ko" ? `${fixturePhrase}_KO_PROJECT_BODY` : `${fixturePhrase}_PROJECT_BODY`;
        warnOrFail(
          theme,
          !!postRecord && postRecord.kind === "post" && postRecord.title === expectedPostTitle && String(postRecord.body || "").includes(expectedPostBody),
          `[${lang}] 搜索索引缺少本地化文章记录或 URL / 标题 / 正文不符：期望 ${expectedPostTitle} @ ${expectedPostUrl}`,
        );
        warnOrFail(
          theme,
          !!projectRecord && projectRecord.kind === "project" && projectRecord.title === expectedProjectTitle && String(projectRecord.body || "").includes(expectedProjectBody),
          `[${lang}] 搜索索引缺少本地化作品记录或 URL / 标题 / 正文不符：期望 ${expectedProjectTitle} @ ${expectedProjectUrl}`,
        );
        const fallbackPost = records.find((r) => r?.url === `${expectedBaseForLang}posts/${fixtureNameB}/`);
        const fallbackProject = records.find((r) => r?.url === `${expectedBaseForLang}projects/${fixtureProjectNameB}/`);
        warnOrFail(theme, fallbackPost?.title === fixtureTitleB, `[${lang}] 无译文文章应在搜索索引中回退主语言标题`);
        warnOrFail(theme, fallbackProject?.title === fixtureProjectTitleB, `[${lang}] 无译文作品应在搜索索引中回退主语言标题`);
        warnOrFail(
          theme,
          records.every((r) => r && (r.kind === "post" || r.kind === "project") && typeof r.url === "string" && !r.url.includes("/notes/")),
          `[${lang}] 搜索索引只能包含文章与作品，不得包含 /notes/`,
        );
        warnOrFail(
          theme,
          records.every((r) => !JSON.stringify(r).includes(fixtureNotePhrase)),
          `[${lang}] 搜索索引不得收录小笺正文`,
        );
        const urls = records.map((r) => r?.url);
        warnOrFail(theme, new Set(urls).size === urls.length, `[${lang}] 搜索索引存在重复条目或译文重复收录`);
        warnOrFail(theme, records.filter((r) => r?.url === expectedPostUrl).length === 1, `[${lang}] 搜索索引应恰好收录一条主语言文章 fixture`);
        warnOrFail(theme, records.filter((r) => r?.url === expectedProjectUrl).length === 1, `[${lang}] 搜索索引应恰好收录一条主语言作品 fixture`);
        const expectedLabels = expectedSearchLabels(lang);
        warnOrFail(
          theme,
          Object.entries(expectedLabels).every(([k, v]) => searchPayload.labels[k] === v),
          `[${lang}] 搜索组件文案未按当前语言精确本地化（应匹配 ${JSON.stringify(expectedLabels)}）`,
        );
        warnOrFail(
          theme,
          records.every((r) => !r?.url?.includes(fixtureDraftName) && !JSON.stringify(r).includes(fixtureDraftPhrase)),
          `[${lang}] 搜索索引不得收录草稿（${fixtureDraftName}）`,
        );
      }
    }
    const postDetailHtmlForShare = fs.readFileSync(path.join(outDir, `${prefix}posts/${fixtureName}/index.html`), "utf8");
    assertShare(
      postDetailHtmlForShare,
      `[${lang}] 文章详情`,
      `https://example.github.io${expectedBaseForLang}posts/${fixtureName}/`,
      lang,
    );
    const fallbackCardForLang = findGithubCard(postDetailHtmlForShare, fixtureGithubFallbackRepo);
    warnOrFail(
      theme,
      fallbackCardForLang.includes(expectedGithubLoading(lang)),
      `[${lang}] GitHub 卡片运行时降级缺少当前语言加载文案「${expectedGithubLoading(lang)}」`,
    );
    checkSwitcher(theme, indexHtml, `[${lang}] ${prefix}index.html`, {
      languages: manifest.languages,
      defaultLang,
      currentLang: lang,
      basePath,
      rest: "",
    });
    checkSwitcher(theme, archivePageHtml, `[${lang}] ${prefix}archive/index.html`, {
      languages: manifest.languages,
      defaultLang,
      currentLang: lang,
      basePath,
      rest: "archive/",
    });
    const requiredOutputs = [
      ["rss.xml", "<rss"],
      ["robots.txt", "Sitemap:"],
    ];
    if (!prefix) requiredOutputs.push(["sitemap-index.xml", "sitemapindex"]);
    for (const [rel, needle] of requiredOutputs) {
      const outputPath = path.join(outDir, prefix + rel);
      warnOrFail(theme, fs.existsSync(outputPath), `[${lang}] 缺少 ${prefix}${rel}`);
      warnOrFail(
        theme,
        fs.readFileSync(outputPath, "utf8").includes(needle),
        `[${lang}] ${prefix}${rel} 内容缺少 ${needle}`,
      );
    }
    const robots = fs.readFileSync(path.join(outDir, prefix + "robots.txt"), "utf8");
    const expectedBase = basePath === "/" ? "/" : basePath.replace(/\/+$/, "") + "/";
    const sitemapLine = robots.split("\n").find((l) => l.startsWith("Sitemap:")) || "";
    warnOrFail(theme, sitemapLine.includes(`${expectedBase}sitemap-index.xml`), `[${lang}] robots.txt Sitemap 未使用正确 base：${sitemapLine}`);
  }

  // Universal Markdown fixture: all 3 themes must render every extension.
  const fixtureFile = path.join(outDir, `posts/${fixtureName}/index.html`);
  const fixtureHtml = fs.readFileSync(fixtureFile, "utf8");
  for (const needle of [
    "colophon-admonition",
    "colophon-github-card",
    "colophon-spoiler",
    "colophon-video",
    "colophon-video-fallback",
    "youtube-nocookie.com/embed/dQw4w9WgXcQ",
    "player.bilibili.com/player.html?bvid=BV1xx411c7mD",
    `${fixturePhrase}_ADMONITION`,
    `${fixturePhrase}_TITLE`,
    `${fixturePhrase}_ADJACENT_ADMONITION`,
    `${fixturePhrase}_GITHUB_ALERT`,
    `${fixturePhrase}_SPOILER`,
  ]) {
    warnOrFail(theme, fixtureHtml.includes(needle), `通用 Markdown 渲染缺失：${needle}`);
  }
  const prefetchedCard = findGithubCard(fixtureHtml, fixtureGithubRepo);
  warnOrFail(
    theme,
    !!prefetchedCard &&
      /\bdata-github-source="build"/.test(prefetchedCard) &&
      prefetchedCard.includes(fixtureGithubDescription) &&
      !/\bcg-loading\b/.test(prefetchedCard) &&
      !prefetchedCard.includes("api.github.com"),
    "GitHub 卡片 best-effort 构建增强：已缓存仓库应直接输出静态描述 / 数据，不能停留在加载态或再次运行时请求",
  );
  const fallbackCard = findGithubCard(fixtureHtml, fixtureGithubFallbackRepo);
  warnOrFail(
    theme,
    !!fallbackCard &&
      /\bdata-github-source="runtime"/.test(fallbackCard) &&
      /\bcg-loading\b/.test(fallbackCard) &&
      fallbackCard.includes("api.github.com") &&
      fallbackCard.includes("正在加载仓库…"),
    "GitHub 卡片 best-effort 降级：未缓存仓库应保留原有加载卡片与运行时回退，且本地化加载文案",
  );
  warnOrFail(theme, !fixtureHtml.includes(":::note"), "带标题且紧跟在 ::video 后的 Admonition 指令未被转换");
  warnOrFail(
    theme,
    fixtureHtml.includes(`<strong>${fixturePhrase}_INLINE_BOLD</strong>`),
    "单段 :::note 内的加粗格式丢失",
  );
  warnOrFail(
    theme,
    fixtureHtml.includes(`href="https://example.com/${fixturePhrase}_INLINE_LINK"`),
    "单段 :::note 内的链接 URL 丢失",
  );
  const taskBoxes = [...fixtureHtml.matchAll(/<input\b[^>]*type="checkbox"[^>]*>/gi)].map((match) => match[0]);
  warnOrFail(
    theme,
    taskBoxes.some((tag) => /\bcolophon-task-checkbox\b/.test(tag) && /\baria-label="[^"]+"/.test(tag)),
    "GFM 任务列表复选框缺少可访问名称 aria-label",
  );
  let usesAllPostMeta = false;
  for (const rel of walkHtml(outDir)) {
    const html = fs.readFileSync(path.join(outDir, rel), "utf8");
    warnOrFail(theme, !html.includes("evil.example"), `${rel}: 不安全 URL fixture（// 或 /\\）未被白名单拦截`);
    if (html.includes("api/allPostMeta.json")) usesAllPostMeta = true;

    for (const tag of html.match(/<a\b[^>]*\btarget=["']_blank["'][^>]*>/gi) || []) {
      const relMatch = tag.match(/\brel=["']([^"']*)["']/i);
      const tokens = new Set((relMatch?.[1] || "").toLowerCase().split(/\s+/).filter(Boolean));
      warnOrFail(
        theme,
        tokens.has("noopener") && tokens.has("noreferrer"),
        `${rel}: target="_blank" 链接缺少 rel="noopener noreferrer"：${tag.slice(0, 180)}`,
      );
    }
  }
  if (usesAllPostMeta) {
    const metaFile = path.join(outDir, "api/allPostMeta.json");
    warnOrFail(theme, fs.existsSync(metaFile), "页面引用了本地 api/allPostMeta.json（日历），但构建产物缺少该文件");
    if (fs.existsSync(metaFile)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
        warnOrFail(
          theme,
          Array.isArray(meta) && meta.some((item) => item?.id === fixtureName) && !JSON.stringify(meta).includes(fixtureDraftName),
          "api/allPostMeta.json 应包含已发布文章 fixture 且排除草稿",
        );
      } catch {
        warnOrFail(theme, false, "api/allPostMeta.json 不是合法 JSON");
      }
    }
  }
  for (const prefix of topics) {
    const fixturePage = path.join(outDir, `${prefix}posts/${fixtureName}/index.html`);
    if (!fs.existsSync(fixturePage)) continue;
    const html = fs.readFileSync(fixturePage, "utf8");
    warnOrFail(theme, !html.includes("/demo/demo/") && !html.includes("/demo/en/demo/"), `[${prefix || defaultLang}] 站点根 base 被重复拼接（/demo/demo/ 或 /demo/en/demo/）`);
    if (basePath !== "/") {
      warnOrFail(
        theme,
        html.includes('src="/demo/uploads/colophon-base-check.png"'),
        `[${prefix || defaultLang}] 已带站点根 base 的图片链接被改写（期望 /demo/uploads/colophon-base-check.png）`,
      );
      const enPage = path.join(outDir, `en/posts/${fixtureName}/index.html`);
      if (fs.existsSync(enPage)) {
        const enHtml = fs.readFileSync(enPage, "utf8");
        warnOrFail(theme, enHtml.includes('src="/demo/uploads/colophon-base-check.png"'), "en 壳中已带站点根 base 的图片链接被重复拼接");
      }
    }
  }
  const cssFiles = relList(outDir).filter((f) => f.endsWith(".css") && !f.includes("pagefind/"));
  const cssBlob = cssFiles.map((f) => fs.readFileSync(path.join(outDir, f), "utf8")).join("\n");
  for (const needle of [".colophon-admonition", ".colophon-video", ".colophon-spoiler", ".colophon-github-card"]) {
    warnOrFail(theme, cssBlob.includes(needle), `共享 Markdown 样式缺失：${needle}`);
  }
  for (const needle of [".colophon-code-copy", ".colophon-code-copy-host"]) {
    warnOrFail(theme, cssBlob.includes(needle), `共享复制按钮样式缺失：${needle}`);
  }
  const inlineStyleBlob = walkHtml(outDir)
    .flatMap((rel) => [...fs.readFileSync(path.join(outDir, rel), "utf8").matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]))
    .join("\n");
  const sharedStyleBlob = `${cssBlob}\n${inlineStyleBlob}`;
  for (const needle of [".colophon-search-panel", ".colophon-share-panel", ".colophon-share-qr"]) {
    warnOrFail(theme, sharedStyleBlob.includes(needle), `0.6.1 共享地板组件样式缺失：${needle}`);
  }

  // themeColor must visibly drive a primary style, not just accent-color or text selection.
  if ((manifest.capabilities?.provides ?? []).includes("themeColor")) {
    const boundHue =
      /--(?:theme-hue|config-hue|configHue|hue)\b/.test(rootIndexHtml) ||
      /setProperty\(\s*["']--(?:theme-hue|hue)["']/.test(rootIndexHtml);
    // Drop every selection rule (including vendor-prefixed ones) without eating preceding braces.
    const visibleCss = cssBlob.replace(/[^{}]*selection[^{}]*\{[^{}]*\}/gi, "");
    const hueVarPattern = "--(?:theme-hue|hue)";
    const customHueVars = new Set();
    for (const match of visibleCss.matchAll(new RegExp(`(--[a-z0-9-]+)\\s*:\\s*[^;{}]*var\\(${hueVarPattern}\\b[^;{}]*`, "gi"))) {
      customHueVars.add(match[1].toLowerCase());
    }
    const visibleProps = new Set([
      "color",
      "background",
      "background-color",
      "border",
      "border-color",
      "border-top-color",
      "border-right-color",
      "border-bottom-color",
      "border-left-color",
      "fill",
      "stroke",
      "text-decoration-color",
    ]);
    let visibleHue = false;
    for (const match of visibleCss.matchAll(/(?:^|[;{]\s*)([a-z-]+)\s*:\s*([^;{}]+)/gi)) {
      const prop = match[1].toLowerCase();
      const value = match[2];
      if (!visibleProps.has(prop)) continue;
      if (new RegExp(`var\\(${hueVarPattern}\\b`, "i").test(value)) {
        visibleHue = true;
        break;
      }
      for (const custom of customHueVars) {
        if (value.toLowerCase().includes(`var(${custom})`)) {
          visibleHue = true;
          break;
        }
      }
      if (visibleHue) break;
    }
    warnOrFail(
      theme,
      boundHue && visibleHue,
      "capabilities.provides 声明了 themeColor，但构建产物没有把色相变量用于可见主色（仅 accent-color/选区或未被可见属性使用的自定义变量不算，参考 Sphere 应不声明）",
    );
  }

  // KaTeX math is mandatory floor for every bundled theme (features.katex defaults true).
  warnOrFail(theme, /class="[^"]*\bkatex\b[^"]*"/.test(fixtureHtml), "KaTeX 渲染缺失：fixture 的 $E = mc^2$ 未输出 .katex");
  warnOrFail(theme, cssBlob.includes(".katex"), "KaTeX 样式缺失：构建产物没有 .katex CSS");

  // Code highlighting + shared copy button hook.
  warnOrFail(
    theme,
    /(expressive-code|astro-code|shiki)/.test(fixtureHtml),
    "代码块未高亮：未找到 Expressive Code / Shiki 标记",
  );
  const fixtureText = fixtureHtml.replace(/<[^>]+>/g, "");
  warnOrFail(theme, fixtureText.includes("const answer = 42"), "代码块内容未渲染");
  warnOrFail(theme, fixtureHtml.includes("data-colophon-code-copy"), "缺少共享复制按钮标记 data-colophon-code-copy");
  warnOrFail(
    theme,
    fixtureHtml.includes("复制代码") || fixtureHtml.includes("Copy code"),
    "复制按钮缺少本地化 aria-label 文案",
  );
  const jsBlob = relList(outDir)
    .filter((f) => f.endsWith(".js") && !f.includes("pagefind/"))
    .map((f) => fs.readFileSync(path.join(outDir, f), "utf8"))
    .join("\n");
  const inlineScripts = [...fixtureHtml.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1] ?? "")
    .join("\n");
  warnOrFail(
    theme,
    `${jsBlob}\n${inlineScripts}`.includes("colophon-code-copy"),
    "复制按钮脚本未内联或打包",
  );

  // ::video iframes must be lazy; raw <iframe> in Markdown must still pass through.
  const ytIframe =
    fixtureHtml.match(/<iframe\b[^>]*src="https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ"[^>]*>/)?.[0] ?? "";
  warnOrFail(theme, !!ytIframe && /loading="lazy"/.test(ytIframe), "::video YouTube iframe 缺少 loading=lazy");
  const langKey = defaultLang.toLowerCase();
  const expectedVideoTitle = /^zh[_-]tw|^zh[_-]hk/.test(langKey)
    ? "嵌入影片"
    : /^zh/.test(langKey)
      ? "嵌入视频"
      : /^ko/.test(langKey)
        ? "임베드된 동영상"
        : /^ja/.test(langKey)
          ? "埋め込み動画"
          : "Embedded video";
  const taskLabels = /^zh[_-]tw|^zh[_-]hk/.test(langKey)
    ? ["已完成任務", "未完成任務"]
    : /^zh/.test(langKey)
      ? ["已完成任务", "未完成任务"]
      : /^ko/.test(langKey)
        ? ["완료된 작업", "완료되지 않은 작업"]
        : /^ja/.test(langKey)
          ? ["完了したタスク", "未完了のタスク"]
          : ["Completed task", "Incomplete task"];
  const videoTitle = ytIframe.match(/\btitle="([^"]*)"/)?.[1] ?? "";
  warnOrFail(
    theme,
    videoTitle === expectedVideoTitle,
    `::video iframe title 未按语言本地化（期望 ${expectedVideoTitle}，实际 ${videoTitle || "(缺失)"}）`,
  );
  const taskCheckboxTags = taskBoxes.filter((tag) => /\bcolophon-task-checkbox\b/.test(tag));
  warnOrFail(
    theme,
    taskCheckboxTags.length >= 2 &&
      taskCheckboxTags.length === taskBoxes.length &&
      taskCheckboxTags.every((tag) => taskLabels.some((label) => tag.includes(`aria-label="${label}"`))),
    `GFM 任务复选框 aria-label 未按语言本地化（期望每个都是 ${taskLabels.join(" / ")}）`,
  );
  const rootAstroDir = path.join(outDir, "_astro");
  if (fs.existsSync(rootAstroDir)) {
    const bundledFonts = relList(rootAstroDir).filter((rel) => /\.(woff|ttf)$/i.test(rel));
    warnOrFail(
      theme,
      bundledFonts.length === 0,
      `构建仍打包 woff/ttf 字体回退：${bundledFonts.slice(0, 5).join(", ")}`,
    );
    // 归一化后的内容必须按 SHA-256 唯一：不同 hash 文件名的同内容副本说明跨语言去重没做完。
    const byHash = new Map();
    for (const rel of relList(rootAstroDir)) {
      const full = path.join(rootAstroDir, rel);
      if (!fs.statSync(full).isFile()) continue;
      const digest = createHash("sha256").update(fs.readFileSync(full)).digest("hex");
      const group = byHash.get(digest) ?? [];
      group.push(rel);
      byHash.set(digest, group);
    }
    const duplicateGroups = [...byHash.values()].filter((group) => group.length > 1);
    warnOrFail(
      theme,
      duplicateGroups.length === 0,
      `根 _astro 仍有同内容不同文件名的重复资源：${duplicateGroups
        .slice(0, 3)
        .map((group) => group.join(" = "))
        .join("；")}`,
    );
  }
  for (const prefix of topics) {
    if (!prefix) continue;
    warnOrFail(
      theme,
      !fs.existsSync(path.join(outDir, `${prefix}_astro`)),
      `[${prefix.replace(/\/$/, "")}] 非默认语言仍复制整套 _astro 资源`,
    );
  }
  // 运行时资源地址：Vite preload-helper 若仍拼接语言 base，动态 modulepreload 会 404。
  const builtJsOutsidePagefind = relList(outDir)
    .filter((rel) => rel.endsWith(".js") && !rel.includes("pagefind/"))
    .map((rel) => ({
      rel,
      text: fs.readFileSync(path.join(outDir, rel), "utf8"),
    }));
  for (const prefix of topics) {
    if (!prefix) continue;
    const langId = prefix.replace(/\/$/, "");
    const langBase = `${rootBasePath}${langId}/`;
    const escapedLangBase = langBase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const runtimeHelper = new RegExp(
      `function\\s*\\(\\s*([A-Za-z_$][\\w$]*)\\s*\\)\\s*\\{\\s*return\\s*["'\`]${escapedLangBase}["'\`]\\s*\\+\\s*\\1\\b`,
    );
    const offending = builtJsOutsidePagefind.find(({ text }) => runtimeHelper.test(text));
    warnOrFail(
      theme,
      !offending,
      `[${langId}] 运行时资源前缀仍拼接 ${langBase}（${offending?.rel ?? "?"}），动态 modulepreload/import 会 404`,
    );
    // 非默认语言 HTML 里的静态 modulepreload / script 目标也必须真实存在。
    for (const entry of fs.readdirSync(path.join(outDir, prefix), { withFileTypes: true, recursive: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
      const html = fs.readFileSync(path.join(entry.parentPath ?? "", entry.name), "utf8");
      for (const tag of html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*>/gi)) {
        const href = tag[0].match(/\bhref="([^"]+)"/i)?.[1] ?? "";
        if (!href.startsWith(rootBasePath)) continue;
        const relPath = href.slice(rootBasePath.length);
        warnOrFail(
          theme,
          fs.existsSync(path.join(outDir, relPath)),
          `[${langId}] modulepreload 目标不存在：${href}`,
        );
      }
    }
  }
  // JS 的 __vite__mapDeps / 动态 import 里的 _astro/文件名 字面量必须全部存在于根 _astro。
  if (fs.existsSync(rootAstroDir)) {
    const missingAstroRefs = new Set();
    for (const { text } of builtJsOutsidePagefind) {
      for (const match of text.matchAll(/["'`]_astro\/([A-Za-z0-9._-]+)["'`]/g)) {
        if (!fs.existsSync(path.join(rootAstroDir, match[1]))) missingAstroRefs.add(match[1]);
      }
    }
    warnOrFail(
      theme,
      missingAstroRefs.size === 0,
      `JS 引用的 _astro 资源不存在：${[...missingAstroRefs].slice(0, 5).join(", ")}`,
    );
  }
  const biliIframe =
    fixtureHtml.match(
      /<iframe\b[^>]*src="https:\/\/player\.bilibili\.com\/player\.html\?bvid=BV1xx411c7mD[^"]*"[^>]*>/,
    )?.[0] ?? "";
  warnOrFail(theme, !!biliIframe && /loading="lazy"/.test(biliIframe), "::video Bilibili iframe 缺少 loading=lazy");
  warnOrFail(theme, fixtureHtml.includes(`${fixturePhrase}_RAW_IFRAME`), "原始 <iframe> 未在构建产物中保留");

  // Banner fixture: when a theme declares banner.src, the checker temporarily enables it.
  const rootBase = basePath === "/" ? "/" : `${basePath.replace(/\/+$/, "")}/`;

  if (bannerAsset) {
    const expectedSrc = `${rootBase}${bannerAsset.replace(/^\/+/, "")}`;
    const escapedSrc = expectedSrc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    warnOrFail(
      theme,
      rootIndexHtml.includes('id="banner-wrapper"') || rootIndexHtml.includes('id="wallpaper-wrapper"'),
      "banner: 首页缺少 #banner-wrapper 或 #wallpaper-wrapper",
    );
    warnOrFail(
      theme,
      rootIndexHtml.includes('id="banner"') || rootIndexHtml.includes('id="banner-images-container"'),
      "banner: 首页缺少 #banner 或 #banner-images-container",
    );
    warnOrFail(
      theme,
      new RegExp(`<img\\b[^>]*src="${escapedSrc}"`).test(rootIndexHtml),
      `banner: 首页头图 img 未使用 BASE_PATH 前缀 ${expectedSrc}`,
    );
    warnOrFail(theme, /object-position:\s*top/.test(rootIndexHtml), "banner: banner.position=top 未生效");
  }

  // Site share image fixture: article without cover + non-article pages use site.json#shareImage.
  if (shareAsset) {
    const expectedDefault = `${rootBase}${shareAsset.replace(/^\/+/, "")}`;
    const expectedEn = `${rootBase}en/${shareAsset.replace(/^\/+/, "")}`;
    const ogImage = (html) => html.match(/property="og:image"\s+content="([^"]+)"/)?.[1] ?? "";
    const assertShare = (label, html, expectedPath) => {
      const value = ogImage(html);
      let pathname = "";
      try {
        pathname = new URL(value).pathname;
      } catch {
        pathname = "";
      }
      warnOrFail(theme, /^https?:\/\//i.test(value), `${label}: 缺少绝对 og:image`);
      warnOrFail(
        theme,
        pathname === expectedPath,
        `${label}: og:image 应为站点分享图路径 ${expectedPath}，实际 ${value || "(缺失)"}`,
      );
    };
    assertShare("分享图 fixture 文章", fixtureHtml, expectedDefault);
    assertShare("分享图 首页", rootIndexHtml, expectedDefault);
    warnOrFail(
      theme,
      fs.existsSync(path.join(outDir, shareAsset.replace(/^\/+/, ""))),
      `分享图 fixture 文件未复制到构建产物：${shareAsset}`,
    );
    const enPostFile = path.join(outDir, `en/posts/${fixtureName}/index.html`);
    const enIndexFile = path.join(outDir, "en/index.html");
    if (fs.existsSync(enPostFile)) assertShare("分享图 en 文章", fs.readFileSync(enPostFile, "utf8"), expectedEn);
    if (fs.existsSync(enIndexFile)) assertShare("分享图 en 首页", fs.readFileSync(enIndexFile, "utf8"), expectedEn);
  }

  // Social: WeChat is icon + plain text (never an anchor); Steam and unknown use shared icons.
  const allDefaultHtml = walkHtml(outDir)
    .filter((rel) => !manifest.languages.some((l) => l !== defaultLang && rel.startsWith(`${l}/`)))
    .map((rel) => fs.readFileSync(path.join(outDir, rel), "utf8"))
    .join("\n");
  warnOrFail(theme, /data-social="wechat"/.test(allDefaultHtml), "社交链接未渲染微信项（profile.social 非空时必须可见）");
  warnOrFail(theme, allDefaultHtml.includes("colophon_check_wechat"), "微信项没有显示微信号纯文本");
  warnOrFail(theme, !/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*colophon_check_wechat/.test(allDefaultHtml), "微信项不应生成 <a> 链接");
  warnOrFail(theme, !/<a\b[^>]*colophon_check_wechat/.test(allDefaultHtml), "微信项不应出现在 <a> 属性中");
  warnOrFail(theme, /data-social="wechat"[\s\S]{0,400}<svg/.test(allDefaultHtml), "微信项缺少共享图标");
  warnOrFail(theme, /data-social="steam"[\s\S]{0,400}<svg/.test(allDefaultHtml), "Steam 社交项未渲染共享图标");
  warnOrFail(theme, /data-social="link"[\s\S]{0,400}<svg/.test(allDefaultHtml), "未知社交平台未回退到通用链接图标");

  // Archive timeline contains posts + projects, anchors, ordering and localized periods.
  const archiveHtml = fs.readFileSync(path.join(outDir, "archive/index.html"), "utf8");
  warnOrFail(theme, !/\bdata-archive-filter\b/.test(archiveHtml), "归档页是纯归档，不应再渲染筛选器 data-archive-filter");
  warnOrFail(theme, !/\bdata-tag-item\b/.test(archiveHtml), "归档页是纯归档，不应再带 data-tag-item 筛选钩子");
  warnOrFail(theme, /data-timeline="posts"/.test(archiveHtml), "归档页缺少文章时间线");
  warnOrFail(theme, /data-timeline="projects"/.test(archiveHtml), "归档页缺少作品时间线");
  warnOrFail(theme, /\bid="posts"/.test(archiveHtml), "归档页缺少 #posts 锚点");
  warnOrFail(theme, /\bid="projects"/.test(archiveHtml), "归档页缺少 #projects 锚点");
  const projectSrc = fs.readFileSync(path.join(themeDir, "src/content/projects/sample-project.md"), "utf8");
  const projectTitle = (projectSrc.match(/^title:\s*(.+)$/m)?.[1] || "").replace(/^["']|["']$/g, "").trim();
  warnOrFail(theme, !projectTitle || archiveHtml.includes(projectTitle), `归档页没有包含作品「${projectTitle}」`);

  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const html = prefix ? fs.readFileSync(path.join(outDir, prefix + "archive/index.html"), "utf8") : archiveHtml;
    const expectedPresent = expectedProjectPeriod("2025-03", "present", lang);
    const expectedFinished = expectedProjectPeriod("2024-01", "2024-06", lang);
    warnOrFail(
      theme,
      html.includes(`data-project-period="${expectedPresent}"`),
      `[${lang}] 归档作品时间线缺少 present 项目时段 ${expectedPresent}`,
    );
    warnOrFail(
      theme,
      html.includes(`data-project-period="${expectedFinished}"`),
      `[${lang}] 归档作品时间线缺少结束项目时段 ${expectedFinished}`,
    );
    const expectedBase = `${rootBase}${prefix}`;
    const acctPostHref = `${expectedBase}posts/${fixtureName}/`;
    const acctProjectHref = `${expectedBase}projects/${fixtureProjectName}/`;
    warnOrFail(theme, hasAnchor(html, acctPostHref), `[${lang}] 归档文章时间线缺少文章详情链接 ${acctPostHref}`);
    warnOrFail(theme, hasAnchor(html, acctProjectHref), `[${lang}] 归档作品时间线缺少作品详情链接 ${acctProjectHref}`);
    warnOrFail(theme, countHref(html, acctPostHref) === 1, `[${lang}] 归档文章时间线应只出现 1 次逻辑文章条目（译文不应重复入归档）`);
    warnOrFail(theme, countHref(html, acctProjectHref) === 1, `[${lang}] 归档作品时间线应只出现 1 次逻辑作品条目（译文不应重复入归档）`);
  }

  const projectItems = [
    ...archiveHtml.matchAll(
      /<li\b[^>]*data-project-period(?:="([^"]*)")?[^>]*data-project-order="([^"]*)"[^>]*>([\s\S]*?)<\/li>/g,
    ),
  ].map((match) => ({ period: match[1] ?? "", order: match[2], text: stripTags(match[3]) }));
  const itemPresent = projectItems.find((item) => item.text.includes(fixtureProjectTitle));
  const itemFinished = projectItems.find((item) => item.text.includes(fixtureProjectTitleB));
  const itemSample = projectItems.find((item) => item.text.includes(projectTitle));
  warnOrFail(theme, !!itemPresent, "归档作品时间线缺少 fixture present 项目");
  warnOrFail(theme, !!itemFinished, "归档作品时间线缺少 fixture 结束项目");
  warnOrFail(theme, !!itemSample, "归档作品时间线缺少无日期示例作品");
  const expectedDefaultPresent = expectedProjectPeriod("2025-03", "present", defaultLang);
  const expectedDefaultFinished = expectedProjectPeriod("2024-01", "2024-06", defaultLang);
  warnOrFail(
    theme,
    itemPresent.period === expectedDefaultPresent && itemPresent.order === "99",
    `归档 present 项目应输出 data-project-period="${expectedDefaultPresent}" / order=99，实际 "${itemPresent.period}" / ${itemPresent.order}`,
  );
  warnOrFail(
    theme,
    itemFinished.period === expectedDefaultFinished && itemFinished.order === "98",
    `归档结束项目应输出 data-project-period="${expectedDefaultFinished}" / order=98，实际 "${itemFinished.period}" / ${itemFinished.order}`,
  );
  warnOrFail(theme, itemSample.period === "", `无日期示例作品不应显示时段，实际 "${itemSample.period}"`);
  warnOrFail(
    theme,
    projectItems.indexOf(itemPresent) < projectItems.indexOf(itemFinished) &&
      projectItems.indexOf(itemFinished) < projectItems.indexOf(itemSample),
    "归档作品时间线应按 start 倒序，无日期作品按 order 排在末尾（fixture present → fixture finished → 示例作品）",
  );

  // /projects/ stays ordered by `order` ascending.
  const projectsPageHtml = fs.readFileSync(path.join(outDir, "projects/index.html"), "utf8");
  const projectsPageVisible = projectsPageHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const idxSample = projectsPageVisible.indexOf(projectTitle);
  const idxFinished = projectsPageVisible.indexOf(fixtureProjectTitleB);
  const idxPresent = projectsPageVisible.indexOf(fixtureProjectTitle);
  warnOrFail(
    theme,
    idxSample >= 0 && idxFinished >= 0 && idxPresent >= 0,
    "/projects/ 没有渲染全部作品（示例 + fixture）",
  );
  warnOrFail(
    theme,
    idxSample < idxFinished && idxFinished < idxPresent,
    "/projects/ 仍应按 order 升序（示例 order 1 → 98 → 99）",
  );
  warnOrFail(
    theme,
    !/<(?:a|button)\b[^>]*>[^<]*(?:阅读全文|了解更多|Read more)[^<]*<\/(?:a|button)>/i.test(projectsPageVisible),
    "/projects/ 作品卡片不应再出现「阅读全文 / 了解更多 / Read more」CTA",
  );

  // Project detail floor: every language shell links list cards to detail pages,
  // renders the Markdown body with shared extensions/images and preserves external links.
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const expectedBase = `${rootBase}${prefix}`;
    const listHtml = fs.readFileSync(path.join(outDir, `${prefix}projects/index.html`), "utf8");
    for (const slug of [fixtureProjectName, fixtureProjectNameB]) {
      const href = `${expectedBase}projects/${slug}/`;
      warnOrFail(theme, hasAnchor(listHtml, href), `[${lang}] /projects/ 列表缺少作品详情链接 ${href}`);
    }
    warnOrFail(theme, !/<[^>]*\bdata-colophon-share\b/.test(listHtml), `[${lang}] /projects/ 列表不应输出分享组件（仅详情）`);
    for (const [periodStart, periodEnd, periodLabel] of [
      ["2025-03", "present", "present 作品"],
      ["2024-01", "2024-06", "finished 作品"],
    ]) {
      const expectedPeriod = expectedProjectPeriod(periodStart, periodEnd, lang);
      warnOrFail(
        theme,
        listHtml.includes(expectedPeriod) || listHtml.includes(expectedPeriod.replace(" — ", " - ")),
        `[${lang}] /projects/ 列表缺少本地化作品时段「${expectedPeriod}」（${periodLabel}）`,
      );
    }
    const detailHtml = fs.readFileSync(
      path.join(outDir, `${prefix}projects/${fixtureProjectName}/index.html`),
      "utf8",
    );
    assertShare(
      detailHtml,
      `[${lang}] 作品详情`,
      `https://example.github.io${expectedBase}projects/${fixtureProjectName}/`,
      lang,
    );
    const projectBodyNeedles = lang === "en"
      ? [
          fixtureProjectTitleEn,
          `${fixturePhrase}_EN_PROJECT_SECTION`,
          `${fixturePhrase}_EN_PROJECT_BODY`,
          `<strong>${fixturePhrase}_EN_PROJECT_BOLD</strong>`,
          `${fixturePhrase}_EN_PROJECT_ADMONITION`,
          "colophon-admonition",
        ]
      : lang === "ko"
        ? [
            fixtureProjectTitleKo,
            `${fixturePhrase}_KO_PROJECT_SECTION`,
            `${fixturePhrase}_KO_PROJECT_BODY`,
            `<strong>${fixturePhrase}_KO_PROJECT_BOLD</strong>`,
            `${fixturePhrase}_KO_PROJECT_ADMONITION`,
            "colophon-admonition",
          ]
        : [
          `${fixturePhrase}_PROJECT_SECTION`,
          `${fixturePhrase}_PROJECT_BODY`,
          `<strong>${fixturePhrase}_PROJECT_BOLD</strong>`,
          `href="https://example.com/${fixturePhrase}_PROJECT_LINK"`,
          `${fixturePhrase}_PROJECT_ADMONITION`,
          `${fixturePhrase}_PROJECT_SPOILER`,
          "colophon-admonition",
          "colophon-spoiler",
          `${fixturePhrase}_PROJECT_CODE`,
          "data-colophon-code-copy",
        ];
    for (const needle of projectBodyNeedles) {
      warnOrFail(theme, detailHtml.includes(needle), `[${lang}] 作品详情页缺少 Markdown 正文内容：${needle}`);
    }
    warnOrFail(
      theme,
      /class="[^"]*\bkatex\b[^"]*"/.test(detailHtml),
      `[${lang}] 作品详情页正文里的行内公式未经过 KaTeX`,
    );
    const expectedImage = `${expectedBase}uploads/colophon-project-check.png`;
    const projectImageTag =
      [...detailHtml.matchAll(/<img\b[^>]*>/gi)]
        .map((m) => m[0])
        .find((tag) => tag.includes(`src="${expectedImage}"`)) ?? "";
    warnOrFail(
      theme,
      !!projectImageTag,
      `[${lang}] 作品详情页正文图片未按 BASE_PATH / 语言前缀输出（期望 src="${expectedImage}"）`,
    );
    warnOrFail(
      theme,
      /loading="lazy"/.test(projectImageTag) && /decoding="async"/.test(projectImageTag),
      `[${lang}] 作品详情页正文图片缺少 loading="lazy" / decoding="async"`,
    );
    warnOrFail(
      theme,
      hasAnchor(detailHtml, `${expectedBase}projects/`),
      `[${lang}] 作品详情页缺少返回作品列表链接 ${expectedBase}projects/`,
    );
    warnOrFail(
      theme,
      !detailHtml.includes("evil.example"),
      `[${lang}] 作品详情页仍输出不安全的外链 / 封面 fixture`,
    );
    const detailBHtml = fs.readFileSync(
      path.join(outDir, `${prefix}projects/${fixtureProjectNameB}/index.html`),
      "utf8",
    );
    warnOrFail(
      theme,
      detailBHtml.includes(`${fixturePhrase}_PROJECT_BODY_B`),
      `[${lang}] 作品详情页 B 未渲染 Markdown 正文`,
    );
    const externalLink =
      [...detailBHtml.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)]
        .map((m) => m[0])
        .find((tag) => tag.includes('href="https://example.com/colophon-check-project"')) ?? "";
    warnOrFail(
      theme,
      !!externalLink && /\btarget="_blank"/.test(externalLink) && /\brel="noopener noreferrer"/.test(externalLink),
      `[${lang}] 作品详情页未保留外链或缺少 target=_blank + rel="noopener noreferrer"`,
    );
    const ogImageMatch = detailBHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
    const expectedProjectCoverUrl = `https://example.github.io${expectedBase}${fixtureShareImage}`;
    warnOrFail(
      theme,
      !!ogImageMatch && ogImageMatch[1] === expectedProjectCoverUrl,
      `[${lang}] 作品详情页 og:image 应优先使用作品封面 ${expectedProjectCoverUrl}，实际 ${ogImageMatch?.[1] ?? "(缺失)"}`,
    );
    const contentLang = lang === "en" ? "en" : lang === "ko" ? "ko" : String(defaultLang).replace(/_/g, "-");
    const langAttrCount = (html, value) =>
      [...html.matchAll(new RegExp(`(?<![\\w-])lang=["']${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`, "g"))].length;
    const expectedLangCount = lang === defaultLang || lang === "en" || lang === "ko" ? 2 : 1;
    warnOrFail(
      theme,
      langAttrCount(detailHtml, contentLang) >= expectedLangCount,
      `[${lang}] 作品详情正文主体缺少内容语言标注 lang="${contentLang}"`,
    );
    const fallbackProjectLang = String(defaultLang).replace(/_/g, "-");
    if (lang !== defaultLang) {
      warnOrFail(
        theme,
        detailBHtml.includes(`lang="${fallbackProjectLang}"`),
        `[${lang}] 无译文作品回退主语言时正文主体应标注 lang="${fallbackProjectLang}"`,
      );
    }
  }

  // Content-language annotation also applies to About and primary/fallback post bodies.
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const expectedLang = String(defaultLang).replace(/_/g, "-");
    const aboutHtml = fs.readFileSync(path.join(outDir, `${prefix}about/index.html`), "utf8");
    const aboutLang = lang === "en" && fs.existsSync(path.join(themeDir, "src/content/spec/about.en.md")) ? "en" : expectedLang;
    const aboutMinimum = lang === defaultLang || (lang === "en" && aboutLang === "en") ? 2 : 1;
    const aboutHasLang = [...aboutHtml.matchAll(new RegExp(`(?<![\\w-])lang=["']${aboutLang.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`, "g"))].length >= aboutMinimum;
    warnOrFail(theme, aboutHasLang, `[${lang}] 关于页正文主体缺少内容语言标注 lang="${aboutLang}"`);
  }

  // 0.5.5 per-entry translations: current build language selects translation, otherwise fallback to primary.
  warnOrFail(theme, manifest.languages.includes("en"), "主题 manifest.languages 必须包含 en（地板能力）");
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const isEn = lang === "en";
    const isKo = lang === "ko";
    const expectedBase = `${rootBase}${prefix}`;
    warnOrFail(
      theme,
      !fs.existsSync(path.join(outDir, `${prefix}posts/${fixtureDraftName}/index.html`)),
      `[${lang}] 草稿不应生成路由或 HTML（${prefix}posts/${fixtureDraftName}/）`,
    );
    for (const [artifactLabel, artifactRel] of [
      ["archive", `${prefix}archive/index.html`],
      ["tags", `${prefix}tags/index.html`],
      ["rss", `${prefix}rss.xml`],
    ]) {
      const artifactPath = path.join(outDir, artifactRel);
      if (!fs.existsSync(artifactPath)) continue;
      const artifact = fs.readFileSync(artifactPath, "utf8");
      warnOrFail(
        theme,
        !artifact.includes(fixtureDraftPhrase) && !artifact.includes(fixtureDraftName),
        `[${lang}] ${artifactLabel} 不得收录或链接草稿（${fixtureDraftName}）`,
      );
    }
    // 每个声明语言的每个页面都必须提供可见搜索入口；/notes/ 页不能例外。
    for (const [rel, label] of pageChecks) {
      const pagePath = path.join(outDir, prefix + rel);
      if (!fs.existsSync(pagePath)) continue;
      const pageHtml = fs.readFileSync(pagePath, "utf8");
      const inlineSearch = /\bdata-colophon-search\b/.test(pageHtml) && /<form\b[^>]*\bdata-colophon-search\b/i.test(pageHtml);
      const searchPageHref = `${expectedBase}search/`;
      const linkedSearch = hasAnchor(pageHtml, searchPageHref);
      warnOrFail(
        theme,
        inlineSearch || linkedSearch,
        `[${lang}] ${prefix}${rel}（${label}）缺少可见搜索入口（内嵌搜索表单或指向 ${searchPageHref} 的链接）`,
      );
      if (inlineSearch) {
        warnOrFail(
          theme,
          /aria-label="[^"]+"/.test(pageHtml.match(/<form\b[^>]*\bdata-colophon-search\b[^>]*>/i)?.[0] ?? ""),
          `[${lang}] ${prefix}${rel}: 内嵌搜索表单缺少 aria-label`,
        );
      }
    }
    const postHtml = fs.readFileSync(path.join(outDir, `${prefix}posts/${fixtureName}/index.html`), "utf8");
    const projectHtml = fs.readFileSync(
      path.join(outDir, `${prefix}projects/${fixtureProjectName}/index.html`),
      "utf8",
    );
    const postListHtml = fs.readFileSync(path.join(outDir, `${prefix}projects/index.html`), "utf8");
    if (isEn) {
      for (const needle of [fixtureTitleEn, `${fixturePhrase}_EN_BODY`, `${fixturePhrase}_EN_BOLD`, `${fixturePhrase}_EN_ADMONITION`, "colophon-admonition"]) {
        warnOrFail(theme, postHtml.includes(needle), `[en] 文章译文未按构建语言渲染：缺少 ${needle}`);
      }
      warnOrFail(theme, postHtml.includes("uploads/colophon-base-check.png"), "[en] 文章译文正文图片未渲染");
      warnOrFail(theme, !postHtml.includes(`${fixturePhrase}_ADMONITION`), "[en] 构建英文页时文章详情仍输出主语言正文");
      warnOrFail(
        theme,
        !postHtml.includes("wrong-translation-tag") && !postHtml.includes("wrong-translation-cover.png"),
        "[en] 文章译文的 tags / cover 不应覆盖主条目共享字段",
      );
      for (const needle of [fixtureProjectTitleEn, `${fixturePhrase}_EN_PROJECT_SECTION`, `${fixturePhrase}_EN_PROJECT_BODY`, `${fixturePhrase}_EN_PROJECT_ADMONITION`]) {
        warnOrFail(theme, projectHtml.includes(needle), `[en] 作品译文未按构建语言渲染：缺少 ${needle}`);
      }
      warnOrFail(
        theme,
        projectHtml.includes(expectedProjectPeriod("2025-03", "present", "en")),
        `[en] 作品译文详情应保留主条目时段 ${expectedProjectPeriod("2025-03", "present", "en")}`,
      );
      warnOrFail(
        theme,
        !projectHtml.includes("wrong-translation-project-cover.png") &&
          !projectHtml.includes("wrong-translation-link") &&
          !projectHtml.includes(`${fixturePhrase}_PROJECT_SECTION`),
        "[en] 作品译文的 cover / link / 正文应使用译文与主条目共享字段，不应回退到主语言正文",
      );
      warnOrFail(theme, postListHtml.includes(fixtureProjectTitleEn), "[en] /projects/ 列表应显示英文作品标题");
      warnOrFail(theme, !postListHtml.includes(`${fixturePhrase}_PROJECT_SECTION`), "[en] /projects/ 列表不应渲染主语言项目正文");
    } else if (isKo) {
      for (const needle of [fixtureTitleKo, `${fixturePhrase}_KO_BODY`, `${fixturePhrase}_KO_BOLD`, `${fixturePhrase}_KO_ADMONITION`, "colophon-admonition"]) {
        warnOrFail(theme, postHtml.includes(needle), `[ko] 文章译文未按构建语言渲染：缺少 ${needle}`);
      }
      warnOrFail(theme, postHtml.includes("uploads/colophon-base-check.png"), "[ko] 文章译文正文图片未渲染");
      warnOrFail(theme, !postHtml.includes(`${fixturePhrase}_ADMONITION`), "[ko] 构建韩文页时文章详情仍输出主语言正文");
      warnOrFail(
        theme,
        !postHtml.includes("wrong-translation-tag") && !postHtml.includes("wrong-translation-cover.png"),
        "[ko] 文章译文的 tags / cover 不应覆盖主条目共享字段",
      );
      for (const needle of [fixtureProjectTitleKo, `${fixturePhrase}_KO_PROJECT_SECTION`, `${fixturePhrase}_KO_PROJECT_BODY`, `${fixturePhrase}_KO_PROJECT_ADMONITION`]) {
        warnOrFail(theme, projectHtml.includes(needle), `[ko] 作品译文未按构建语言渲染：缺少 ${needle}`);
      }
      warnOrFail(
        theme,
        projectHtml.includes(expectedProjectPeriod("2025-03", "present", "ko")),
        `[ko] 作品译文详情应保留主条目时段 ${expectedProjectPeriod("2025-03", "present", "ko")}`,
      );
      warnOrFail(
        theme,
        !projectHtml.includes("wrong-translation-project-cover.png") &&
          !projectHtml.includes("wrong-translation-link") &&
          !projectHtml.includes(`${fixturePhrase}_PROJECT_SECTION`),
        "[ko] 作品译文的 cover / link / 正文应使用译文与主条目共享字段，不应回退到主语言正文",
      );
      warnOrFail(theme, postListHtml.includes(fixtureProjectTitleKo), "[ko] /projects/ 列表应显示韩文作品标题");
      warnOrFail(theme, !postListHtml.includes(`${fixturePhrase}_PROJECT_SECTION`), "[ko] /projects/ 列表不应渲染主语言项目正文");
    } else {
      warnOrFail(theme, postHtml.includes(`${fixturePhrase}_ADMONITION`), `[${lang}] 非英文页应使用主语言文章正文`);
      warnOrFail(theme, !postHtml.includes(`${fixturePhrase}_EN_BODY`), `[${lang}] 非英文页不应输出英文译文正文`);
      warnOrFail(theme, !postHtml.includes(`${fixturePhrase}_KO_BODY`), `[${lang}] 非英文页不应输出韩文译文正文`);
      warnOrFail(theme, projectHtml.includes(`${fixturePhrase}_PROJECT_SECTION`), `[${lang}] 非英文页应使用主语言作品正文`);
      warnOrFail(theme, !projectHtml.includes(`${fixturePhrase}_EN_PROJECT_BODY`), `[${lang}] 非英文页不应输出英文译文正文`);
      warnOrFail(theme, !projectHtml.includes(`${fixturePhrase}_KO_PROJECT_BODY`), `[${lang}] 非英文页不应输出韩文译文正文`);
      warnOrFail(theme, postListHtml.includes(fixtureProjectTitle), `[${lang}] /projects/ 列表应显示主语言作品标题`);
    }
    // Fallback: fixture B has no translation -> even the English shell shows primary content.
    const postBHtml = fs.readFileSync(path.join(outDir, `${prefix}posts/${fixtureNameB}/index.html`), "utf8");
    const projectBHtml = fs.readFileSync(
      path.join(outDir, `${prefix}projects/${fixtureProjectNameB}/index.html`),
      "utf8",
    );
    for (const needle of [fixtureTitleB, `${fixturePhrase}_B`, fixtureFallbackPostMark]) {
      warnOrFail(theme, postBHtml.includes(needle), `[${lang}] 无译文文章 B 应回退显示主语言内容：${needle}`);
    }
    for (const needle of [`${fixturePhrase}_PROJECT_BODY_B`, fixtureFallbackProjectMark]) {
      warnOrFail(theme, projectBHtml.includes(needle), `[${lang}] 无译文作品 B 应回退显示主语言正文：${needle}`);
    }
    // Archive/list localize titles while keeping primary slug links.
    const arcHtml = fs.readFileSync(path.join(outDir, `${prefix}archive/index.html`), "utf8");
    const expectedPostTitle = isEn ? fixtureTitleEn : isKo ? fixtureTitleKo : "Colophon Check Fixture";
    const expectedProjectTitle = isEn ? fixtureProjectTitleEn : isKo ? fixtureProjectTitleKo : fixtureProjectTitle;
    warnOrFail(theme, arcHtml.includes(expectedPostTitle), `[${lang}] 归档时间线未显示当前语言文章标题`);
    warnOrFail(theme, arcHtml.includes(expectedProjectTitle), `[${lang}] 归档时间线未显示当前语言作品标题`);
    warnOrFail(theme, arcHtml.includes(`data-project-period="${expectedProjectPeriod("2025-03", "present", lang)}"`), `[${lang}] 归档作品时段应来自主条目`);
    const rssFile = path.join(outDir, `${prefix}rss.xml`);
    if (fs.existsSync(rssFile)) {
      const rss = fs.readFileSync(rssFile, "utf8");
      warnOrFail(theme, rss.includes(expectedPostTitle), `[${lang}] RSS 未使用当前语言标题`);
      warnOrFail(theme, !rss.includes(`${fixtureName}.en`) && !rss.includes(`${fixtureName}.ko`), `[${lang}] RSS 不应包含译文文件路径`);
      const rssItemLinks = [...rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((match) => match[1].trim());
      const rssPrefix = `https://example.github.io${rootBase}${prefix}`;
      warnOrFail(
        theme,
        rssItemLinks.length > 0 && rssItemLinks.every((link) => link.startsWith(rssPrefix)),
        `[${lang}] RSS <item><link> 应全部指向 ${rssPrefix}，实际 ${rssItemLinks.join(" | ") || "(无条目链接)"}`,
      );
    }
    for (const localeSuffix of [".en", ".ko"]) {
      warnOrFail(theme, !fs.existsSync(path.join(outDir, `${prefix}posts/${fixtureName}${localeSuffix}/index.html`)), `[${lang}] 不应为译文文件单独生成路由`);
      warnOrFail(theme, !fs.existsSync(path.join(outDir, `${prefix}projects/${fixtureProjectName}${localeSuffix}/index.html`)), `[${lang}] 不应为译文文件单独生成路由`);
    }
  }

  // Localized attribute leakage scan (aria-label / alt / title) for rendered pages.
  const nonDefaultPrefixes = topics.filter(Boolean);
  const zhUiLeakRe = /\b(?:Menu|Display Settings|Light\/Dark Mode|Previous Month|Back to Today|Next Month|Go to About Page|Profile Image|View all posts|background image of the blog|Table of Contents|Back to Top|Reset to Default|Close|Navigation menu|Close menu|Loading repository)\b/i;
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const isEnglish = String(lang).toLowerCase().startsWith("en");
    for (const rel of walkHtml(outDir)) {
      if (prefix && !rel.startsWith(prefix)) continue;
      if (!prefix && nonDefaultPrefixes.some((other) => rel.startsWith(other))) continue;
      const pageHtml = fs.readFileSync(path.join(outDir, rel), "utf8");
      for (const match of pageHtml.matchAll(/\b(aria-label|alt|title)="([^"]*)"/g)) {
        const attr = match[1];
        const value = match[2];
                if (
          isEnglish &&
          attr === "aria-label" &&
          /(?:导航菜单|关闭菜单|显示设置|返回顶部|前往关于页|当前页面的二维码|当前页面链接|系统分享|正在加载仓库)/.test(value)
        ) {
          warnOrFail(theme, false, `[${lang}] ${rel}: 英文页面 aria-label 含未翻译中文：${value}`);
        }
        if (!isEnglish && zhUiLeakRe.test(value)) {
          warnOrFail(theme, false, `[${lang}] ${rel}: 非英文页面 ${attr} 含未本地化英文 UI 文案：${value}`);
        }
      }
    }
  }

  // Content card: SSR counts + base/language-aware archive links.
  const assertContentCard = (label, html, expectedBase) => {
    warnOrFail(theme, /\bdata-content-card\b/.test(html), `${label}: 缺少内容卡片 data-content-card`);
    for (const [key, expected] of [
      ["posts", expectedCounts.posts],
      ["projects", expectedCounts.projects],
      ["notes", expectedCounts.notes],
    ]) {
      const actual = extractDataCount(html, key);
      warnOrFail(
        theme,
        actual === String(expected),
        `${label}: 内容卡片 data-count="${key}" 应为 ${expected}，实际 ${actual ?? "(缺失)"}`,
      );
      const link = extractDataLink(html, key);
      const expectedLink = key === "posts" ? expectedBase : `${expectedBase}${key}/`;
      warnOrFail(
        theme,
        link === expectedLink,
        `${label}: 内容卡片内容入口链接应为 ${expectedLink}，实际 ${link ?? "(缺失)"}`,
      );
    }
  };
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const expectedBase = `${rootBase}${prefix}`;
    const shellIndexHtml = fs.readFileSync(path.join(outDir, `${prefix}index.html`), "utf8");
    const shellArchiveHtml = fs.readFileSync(path.join(outDir, `${prefix}archive/index.html`), "utf8");
    assertContentCard(`[${lang}] 首页内容卡片`, shellIndexHtml, expectedBase);
    assertContentCard(`[${lang}] 归档页内容卡片`, shellArchiveHtml, expectedBase);
  }

  // Notes (0.4 floor): heatmap-style year activity, click-to-jump, month → day timeline, markdown, nav, isolation, sitemap.
  const fixtureSameDay = expectedCounts.notesSameDayDate;
  const fixtureCrossMonth = expectedCounts.notesCrossMonthDate;
  const fixtureSameMonth = fixtureSameDay.slice(0, 7);
  const fixtureCrossMonthKey = fixtureCrossMonth.slice(0, 7);
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    const expectedBase = `${rootBase}${prefix}`;
    const notesHtml = fs.readFileSync(path.join(outDir, `${prefix}notes/index.html`), "utf8");
    warnOrFail(theme, !/\bdata-colophon-share\b/.test(notesHtml), `[${lang}] /notes/ 不应出现分享组件`);
    warnOrFail(
      theme,
      !notesHtml.includes("data-colophon-search-index") && !notesHtml.includes("data-colophon-search-results"),
      `[${lang}] /notes/ 不得输出搜索索引或主搜索结果（THEMES.md 0.6.1 搜索地板）`,
    );
    const notesHref = `${expectedBase}notes/`;
    const langLabel = noteNavLabel(lang);
    const shellIndexHtml = fs.readFileSync(path.join(outDir, `${prefix}index.html`), "utf8");
    warnOrFail(
      theme,
      hasLocalizedNoteNav(shellIndexHtml, notesHref, langLabel),
      `[${lang}] 首页默认导航缺少本地化小笺入口「${langLabel}」${notesHref}`,
    );
    checkAlternates(theme, notesHtml, `[${lang}] /notes/`, {
      languages: manifest.languages,
      defaultLang,
      basePath,
      rest: "notes/",
    });
    checkSwitcher(theme, notesHtml, `[${lang}] /notes/`, {
      languages: manifest.languages,
      defaultLang,
      currentLang: lang,
      basePath,
      rest: "notes/",
    });
    if (usesPagefind) {
      warnOrFail(
        theme,
        /\bdata-pagefind-ignore\b/.test(notesHtml),
        `[${lang}] /notes/ 使用 Pagefind 时必须标记 data-pagefind-ignore，避免小笺进入站内搜索`,
      );
      warnOrFail(theme, !/\bdata-pagefind-body\b/.test(notesHtml), `[${lang}] /notes/ 不应包含 data-pagefind-body`);
    }

    // Heatmap floor: 53 × 7 cells, 365 in-window days, localized month labels, 5-level legend.
    warnOrFail(theme, /\bdata-notes-heatmap\b/.test(notesHtml), `[${lang}] /notes/ 缺少 data-notes-heatmap 热力图`);
    warnOrFail(theme, !/\bdata-notes-calendar\b|notes-cal-month/.test(notesHtml), `[${lang}] /notes/ 不应再输出旧月历标记`);
    const heatmapCells = [...notesHtml.matchAll(/\bdata-notes-heatmap-cell="(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]);
    warnOrFail(
      theme,
      heatmapCells.length === 365 && new Set(heatmapCells).size === 365,
      `[${lang}] /notes/ 热力图应输出 365 个不重复的窗口内日期格，实际 ${heatmapCells.length} / 去重 ${new Set(heatmapCells).size}`,
    );
    for (const monthKey of [fixtureSameMonth, fixtureCrossMonthKey]) {
      const monthTag = notesHtml.match(new RegExp(`<span\\b[^>]*\\bdata-notes-heatmap-month="${monthKey}"[^>]*>([^<]*)</span>`, "i"))?.[0] ?? "";
      const monthText = stripTags(monthTag).trim();
      const expectedLabel = expectedHeatmapMonthLabel(monthKey, lang);
      warnOrFail(
        theme,
        !!monthTag && monthText === expectedLabel,
        `[${lang}] /notes/ 热力图缺少月份标签「${expectedLabel}」（data-notes-heatmap-month="${monthKey}"），实际 ${monthText || "(缺失)"}`,
      );
    }
    const heatmapLegendLevels = noteHeatmapLegendLevels(notesHtml);
    warnOrFail(
      theme,
      heatmapLegendLevels.join(",") === "0,1,2,3,4",
      `[${lang}] /notes/ 热力图图例应包含 level 0–4 五个色块，实际 ${heatmapLegendLevels.join(",") || "(缺失)"}`,
    );
    const sameDayCell = noteHeatmapCellTag(notesHtml, fixtureSameDay);
    warnOrFail(
      theme,
      sameDayCell.includes(`data-note-count="${expectedCounts.notesSameDay}"`),
      `[${lang}] /notes/ 热力图 ${fixtureSameDay} 格应标记 ${expectedCounts.notesSameDay} 条（data-note-count）`,
    );
    warnOrFail(
      theme,
      sameDayCell.includes('data-note-level="2"'),
      `[${lang}] /notes/ 热力图 ${fixtureSameDay} 格（${expectedCounts.notesSameDay} 条）强度应为 level 2`,
    );
    warnOrFail(
      theme,
      new RegExp(`\\bhref="#note-${fixtureSameDay}"`).test(sameDayCell),
      `[${lang}] /notes/ 热力图 ${fixtureSameDay} 格应链接到 #note-${fixtureSameDay}，实际 ${sameDayCell || "(缺失)"}`,
    );
    warnOrFail(
      theme,
      new RegExp(`\\bid="note-${fixtureSameDay}"`).test(notesHtml),
      `[${lang}] /notes/ 热力图跳转目标缺少 id="note-${fixtureSameDay}"`,
    );
    const crossMonthCell = noteHeatmapCellTag(notesHtml, fixtureCrossMonth);
    warnOrFail(
      theme,
      crossMonthCell.includes(`data-note-count="${expectedCounts.notesCrossMonth}"`),
      `[${lang}] /notes/ 热力图 ${fixtureCrossMonth} 格应标记 ${expectedCounts.notesCrossMonth} 条`,
    );
    warnOrFail(
      theme,
      crossMonthCell.includes('data-note-level="1"'),
      `[${lang}] /notes/ 热力图 ${fixtureCrossMonth} 格（1 条）强度应为 level 1`,
    );
    warnOrFail(
      theme,
      new RegExp(`\\bhref="#note-${fixtureCrossMonth}"`).test(crossMonthCell) &&
        new RegExp(`\\bid="note-${fixtureCrossMonth}"`).test(notesHtml),
      `[${lang}] /notes/ 热力图 ${fixtureCrossMonth} 格应链接到存在的时间线锚点 #note-${fixtureCrossMonth}`,
    );

    // Timeline still groups month → day; same-day notes sort by slug desc.
    warnOrFail(theme, new RegExp(`\\bdata-note-month-group="${fixtureSameMonth}"`).test(notesHtml), `[${lang}] /notes/ 时间线缺少 data-note-month-group="${fixtureSameMonth}"`);
    warnOrFail(theme, new RegExp(`\\bdata-note-month-group="${fixtureCrossMonthKey}"`).test(notesHtml), `[${lang}] /notes/ 时间线缺少 data-note-month-group="${fixtureCrossMonthKey}"`);
    warnOrFail(theme, new RegExp(`\\bdata-note-day="${fixtureSameDay}"`).test(notesHtml), `[${lang}] /notes/ 时间线缺少 data-note-day="${fixtureSameDay}"`);
    warnOrFail(theme, new RegExp(`\\bdata-note-day="${fixtureCrossMonth}"`).test(notesHtml), `[${lang}] /notes/ 时间线缺少 data-note-day="${fixtureCrossMonth}"`);
    const posMonthNew = notesHtml.indexOf(`data-note-month-group="${fixtureSameMonth}"`);
    const posMonthOld = notesHtml.indexOf(`data-note-month-group="${fixtureCrossMonthKey}"`);
    warnOrFail(theme, posMonthNew > 0 && posMonthOld > posMonthNew, `[${lang}] /notes/ 时间线月份应按倒序输出（${fixtureSameMonth} 在 ${fixtureCrossMonthKey} 之前）`);
    const posB = notesHtml.indexOf(`data-note-slug="${fixtureNoteNameB}"`);
    const posA = notesHtml.indexOf(`data-note-slug="${fixtureNoteNameA}"`);
    const posC = notesHtml.indexOf(`data-note-slug="${fixtureNoteNameC}"`);
    warnOrFail(
      theme,
      posB > 0 && posA > posB,
      `[${lang}] /notes/ 同一天应输出 fixture B 与 A，且 slug 倒序（B 在 A 前）`,
    );
    warnOrFail(theme, posC > posA, `[${lang}] /notes/ 时间线跨月倒序错误（${fixtureSameMonth} 的小笺应排在 ${fixtureCrossMonthKey} 之前）`);
    warnOrFail(
      theme,
      new RegExp(`<h2[^>]*>[\\s\\S]{0,200}?${fixtureNotePhrase}_HEADING`).test(notesHtml),
      `[${lang}] /notes/ 小笺正文的一级 Markdown 标题应自动降级为 h2（保持页面唯一 h1）`,
    );
    for (const needle of [
      `${fixtureNotePhrase}_ADMONITION`,
      `${fixtureNotePhrase}_SPOILER`,
      "colophon-admonition",
      "colophon-spoiler",
    ]) {
      warnOrFail(theme, notesHtml.includes(needle), `[${lang}] /notes/ 小笺 Markdown 扩展渲染缺失：${needle}`);
    }
    warnOrFail(
      theme,
      /class="[^"]*\bkatex\b[^"]*"/.test(notesHtml) || /\bkatex\b/.test(notesHtml),
      `[${lang}] /notes/ 小笺里的行内公式未经过 KaTeX（features.katex=true）`,
    );
    warnOrFail(
      theme,
      hasLocalizedNoteNav(notesHtml, notesHref, langLabel, { requireCurrent: true }),
      `[${lang}] /notes/ 默认导航缺少当前页高亮且本地化为「${langLabel}」的小笺入口 ${notesHref}（aria-current="page"）`,
    );
    const noteNavAnchors = anchorAttrs(notesHtml).filter(
      (item) => item.href === notesHref && !/\bdata-content-link=/.test(item.tag),
    );
    warnOrFail(
      theme,
      noteNavAnchors.length > 0 && noteNavAnchors.every((item) => item.text.includes(langLabel)),
      `[${lang}] /notes/ 导航中的小笺入口文案应本地化为「${langLabel}」`,
    );

    // Notes have no tags: no tag markers, links, or generated tag routes.
    warnOrFail(theme, !/\bdata-note-tag=|\bnotes-tag-link\b/.test(notesHtml), `[${lang}] /notes/ 不应渲染小笺标签或标签链接`);
    warnOrFail(theme, !/href="[^"]*notes\/tag\//.test(notesHtml), `[${lang}] /notes/ 不应包含 notes/tag/ 链接`);
    warnOrFail(
      theme,
      !fs.existsSync(path.join(outDir, `${prefix}notes/tag`)),
      `[${lang}] 小笺不支持标签，不应生成 notes/tag/ 目录`,
    );
    if (prefix === "") {
      warnOrFail(
        theme,
        hasLocalizedNoteNav(rootIndexHtml, notesHref, langLabel),
        `[${lang}] 默认导航缺少本地化小笺入口「${langLabel}」${notesHref}`,
      );
    }

    // Notes must not leak into archive, rss, tags, or other non-note HTML.
    const langArchive = fs.readFileSync(path.join(outDir, `${prefix}archive/index.html`), "utf8");
    const langTags = fs.readFileSync(path.join(outDir, `${prefix}tags/index.html`), "utf8");
    const langRss = fs.existsSync(path.join(outDir, `${prefix}rss.xml`))
      ? fs.readFileSync(path.join(outDir, `${prefix}rss.xml`), "utf8")
      : "";
    for (const [label, html] of [
      [`[${lang}] /archive/`, langArchive],
      [`[${lang}] /tags/`, langTags],
      [`[${lang}] /rss.xml`, langRss],
    ]) {
      warnOrFail(theme, !html.includes(fixtureNotePhrase), `${label} 不应包含小笺内容（小笺不进归档 / 标签 / RSS）`);
      warnOrFail(theme, !/\bdata-note-slug=/.test(html), `${label} 不应渲染小笺条目`);
    }
  }
  for (const rel of walkHtml(outDir)) {
    if (/(^|\/)notes\//.test(rel)) continue;
    const html = fs.readFileSync(path.join(outDir, rel), "utf8");
    warnOrFail(theme, !html.includes(fixtureNotePhrase), `${rel} 不应包含小笺正文（小笺只出现在 /notes/）`);
    warnOrFail(theme, !/\bdata-note-slug=/.test(html), `${rel} 不应渲染小笺条目`);
  }
  // Search data / assets must not embed note bodies either (covers client-side search indices).
  for (const rel of relList(outDir)) {
    if (/(^|\/)notes\//.test(rel) || /(^|\/)pagefind\//.test(rel)) continue;
    if (!/\.(?:xml|txt|json|js|mjs)$/.test(rel)) continue;
    const content = fs.readFileSync(path.join(outDir, rel), "utf8");
    warnOrFail(theme, !content.includes(fixtureNotePhrase), `${rel} 不应包含小笺正文（搜索索引 / 数据文件不得收录小笺）`);
    warnOrFail(theme, !/\bdata-note-slug=/.test(content), `${rel} 不应渲染小笺条目`);
  }
  const pagefindOut = path.join(outDir, "pagefind");
  if (fs.existsSync(pagefindOut)) {
    for (const rel of relList(pagefindOut)) {
      const buffer = fs.readFileSync(path.join(pagefindOut, rel));
      warnOrFail(theme, !buffer.includes(Buffer.from(fixtureNotePhrase)), `pagefind/${rel} 不应索引小笺正文`);
    }
  }
  // Sitemap must include the notes heatmap page; no tag pages exist.
  const sitemapFile = path.join(outDir, "sitemap-0.xml");
  warnOrFail(theme, fs.existsSync(sitemapFile), "缺少 sitemap-0.xml（sitemap shard 缺失不能静默跳过）");
  if (fs.existsSync(sitemapFile)) {
    const sitemap = fs.readFileSync(sitemapFile, "utf8");
    warnOrFail(theme, sitemap.includes(`${rootBase}notes/`), `sitemap 缺少 ${rootBase}notes/`);
    warnOrFail(theme, !sitemap.includes(`${rootBase}notes/tag/`), `sitemap 不应包含 notes/tag/（小笺不支持标签）`);
    warnOrFail(theme, !sitemap.includes(fixtureDraftName) && !sitemap.includes(fixtureDraftPhrase), "sitemap 不得收录草稿");
    for (const other of manifest.languages.filter((lang) => lang !== defaultLang)) {
      warnOrFail(theme, sitemap.includes(`${rootBase}${other}/`), `sitemap 缺少 ${other} 语言页面 ${rootBase}${other}/`);
    }
  }
  const orphanLangSitemaps = relList(outDir).filter((rel) =>
    manifest.languages.some((lang) => lang !== defaultLang && (rel === `${lang}/sitemap-index.xml` || new RegExp(`^${lang}/sitemap-\\d+\\.xml$`).test(rel))),
  );
  warnOrFail(theme, orphanLangSitemaps.length === 0, `不应残留非默认语言 sitemap 分片：${orphanLangSitemaps.join(", ")}`);
  if (theme === "fuwari") {
    warnOrFail(theme, /id="tags"/.test(rootIndexHtml), 'Fuwari 首页缺少独立的 Tags 卡片（id="tags"）');
    warnOrFail(theme, /id="tags"/.test(archiveHtml), 'Fuwari 归档页缺少独立的 Tags 卡片（id="tags"）');
  }

  // Pagination rel=prev/next (base & language aware) in default and /en/ shells.
  checkPagination(theme, themeDir, manifest, outDir, { basePath, expectedCounts });

  // Declared routes actually exist in the build output.
  for (const route of manifest.routes) {
    const rel = route.path === "/" ? "index.html" : `${route.path.replace(/^\/+|\/+$/g, "")}/index.html`;
    warnOrFail(theme, fs.existsSync(path.join(outDir, rel)), `routes 声明的 ${route.path} 没有构建产物 ${rel}`);
  }

  if (expectRoot) {
    const canonicalMatch = rootIndexHtml.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
    warnOrFail(theme, !!canonicalMatch && canonicalMatch[1].includes(basePath), `子路径构建 canonical 未包含 ${basePath}`);
  }
}

function checkKatexOff(theme, themeDir, manifest) {
  const siteFile = path.join(themeDir, "src/data/site.json");
  const backup = fs.existsSync(siteFile) ? fs.readFileSync(siteFile, "utf8") : null;
  try {
    const site = backup ? JSON.parse(backup) : {};
    site.features = { ...(site.features && typeof site.features === "object" ? site.features : {}), katex: false };
    fs.writeFileSync(siteFile, JSON.stringify(site, null, 2) + "\n");
    runBuild(theme, themeDir, manifest, { SITE_URL: "https://example.github.io", BASE_PATH: "/" });
    const outDir = path.join(themeDir, manifest.build.output || "dist");
    const linked = [];
    for (const rel of walkHtml(outDir)) {
      const html = fs.readFileSync(path.join(outDir, rel), "utf8");
      const tags = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
      if (tags.some((tag) => /rel=["']stylesheet["']/i.test(tag) && /katex/i.test(tag))) linked.push(rel);
    }
    warnOrFail(theme, linked.length === 0, `features.katex=false 时仍加载 KaTeX 样式表：${linked.slice(0, 3).join(", ")}`);
    console.log(`✓ [${theme}] katex-disabled build (CSS link omitted)`);
  } finally {
    if (backup !== null) fs.writeFileSync(siteFile, backup);
  }
}

function checkNotesEmpty(theme, themeDir, manifest) {
  const notesDir = path.join(
    themeDir,
    String(manifest.content?.notes ?? "src/content/notes").replace(/^\/+/, ""),
  );
  const movedTo = path.join(os.tmpdir(), `colophon-check-${theme}-notes-${process.pid}-${Date.now()}`);
  let moved = false;
  try {
    if (fs.existsSync(notesDir)) {
      fs.renameSync(notesDir, movedTo);
      moved = true;
    }
    runBuild(theme, themeDir, manifest, {
      SITE_URL: "https://example.github.io",
      BASE_PATH: "/",
    });
    const outDir = path.join(themeDir, manifest.build.output || "dist");
    const defaultLang = manifest.languages[0] || "zh_CN";
    const topics = ["", ...manifest.languages.filter((l) => l !== defaultLang).map((l) => `${l}/`)];
    for (const prefix of topics) {
      const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
      const file = path.join(outDir, `${prefix}notes/index.html`);
      warnOrFail(theme, fs.existsSync(file), `[${lang}] 无小笺目录时缺少产物 ${prefix}notes/index.html`);
      const html = checkHead(theme, file, `[${lang}] 无小笺空状态`, { basePath: "/" });
      const langKey = String(lang).toLowerCase();
      const emptyCandidates = langKey.startsWith("zh")
        ? langKey === "zh_tw" || langKey === "zh_hk"
          ? ["還沒有小箋", "还没有小笺", "No notes yet"]
          : ["还没有小笺", "No notes yet"]
        : langKey === "ko"
          ? ["노트가 없", "No notes yet"]
          : ["No notes yet"];
      warnOrFail(
        theme,
        emptyCandidates.some((text) => html.includes(text)),
        `[${lang}] /notes/ 空状态缺少本地化文案（${emptyCandidates.join(" / ")}）`,
      );
      warnOrFail(theme, !/\bdata-note-slug=/.test(html), `[${lang}] /notes/ 空状态不应包含小笺条目（无 starter 注入）`);
      warnOrFail(theme, !html.includes(fixtureNotePhrase), `[${lang}] /notes/ 空状态不应包含 fixture 内容`);
      warnOrFail(theme, !/\bdata-notes-heatmap\b/.test(html), `[${lang}] /notes/ 无小笺时不应输出空热力图`);
      warnOrFail(
        theme,
        !fs.existsSync(path.join(outDir, `${prefix}notes/tag`)),
        `[${lang}] 无小笺时不应生成 notes/tag/ 目录`,
      );
    }
    console.log(`✓ [${theme}] empty-state build (notes directory absent)`);
  } finally {
    if (moved) {
      fs.rmSync(notesDir, { recursive: true, force: true });
      fs.renameSync(movedTo, notesDir);
    }
  }
}

async function checkTheme(theme) {
  const sourceDir = path.join(THEMES, theme);
  if (!fs.existsSync(sourceDir)) fail(theme, `主题目录不存在：themes/${theme}`);
  console.log(`\n=== check:theme ${theme} ===`);
  const lockFile = acquireThemeLock(theme);
  let tmpRoot = null;
  try {
    const copied = copyThemeForCheck(theme, sourceDir);
    tmpRoot = copied.tmpRoot;
    const themeDir = copied.targetDir;
    const manifest = staticChecks(theme, themeDir);
    console.log(`✓ [${theme}] static contract + shared kit sync + i18n coverage`);

    const aboutFileEn = path.join(themeDir, "src/content/spec", "about.en.md");
    const postFile = path.join(themeDir, "src/content/posts", `${fixtureName}.md`);
    const postFileB = path.join(themeDir, "src/content/posts", `${fixtureNameB}.md`);
    const projectFile = path.join(themeDir, "src/content/projects", `${fixtureProjectName}.md`);
    const projectFileB = path.join(themeDir, "src/content/projects", `${fixtureProjectNameB}.md`);
    const draftFile = path.join(themeDir, "src/content/posts", `${fixtureDraftName}.md`);
    const postFileEn = path.join(themeDir, "src/content/posts", `${fixtureName}.en.md`);
    const projectFileEn = path.join(themeDir, "src/content/projects", `${fixtureProjectName}.en.md`);
    const postFileKo = path.join(themeDir, "src/content/posts", `${fixtureName}.ko.md`);
    const projectFileKo = path.join(themeDir, "src/content/projects", `${fixtureProjectName}.ko.md`);
    const profileFile = path.join(themeDir, "src/data/profile.json");
    const profileBackup = fs.existsSync(profileFile) ? fs.readFileSync(profileFile, "utf8") : null;
    const siteFile = path.join(themeDir, "src/data/site.json");
    const siteBackup = fs.existsSync(siteFile) ? fs.readFileSync(siteFile, "utf8") : null;
    const bannerFile = path.join(themeDir, "public", fixtureBannerImage);
    const shareFile = path.join(themeDir, "public", fixtureShareImage);
    const notesDirPath = path.join(themeDir, "src/content/notes");
    const baselineNoteDates = countNoteDates(notesDirPath);
    const noteFileA = path.join(notesDirPath, `${fixtureNoteNameA}.md`);
    const noteFileB = path.join(notesDirPath, `${fixtureNoteNameB}.md`);
    const noteFileC = path.join(notesDirPath, `${fixtureNoteNameC}.md`);
    const checkerNow = new Date();
    const pickFixtureDate = (daysAgo) => {
      let d = addLocalDays(checkerNow, -daysAgo);
      while ((baselineNoteDates.get(localDateKey(d)) ?? 0) > 0) d = addLocalDays(d, -1);
      return localDateKey(d);
    };
    const fixtureNoteSameDay = pickFixtureDate(3);
    let crossMonthCursor = addLocalDays(checkerNow, -40);
    let fixtureNoteCrossMonth = localDateKey(crossMonthCursor);
    let crossMonthGuard = 0;
    while (
      (baselineNoteDates.get(fixtureNoteCrossMonth) ?? 0) > 0 ||
      fixtureNoteCrossMonth === fixtureNoteSameDay ||
      fixtureNoteCrossMonth.slice(0, 7) === fixtureNoteSameDay.slice(0, 7)
    ) {
      crossMonthCursor = addLocalDays(crossMonthCursor, -1);
      fixtureNoteCrossMonth = localDateKey(crossMonthCursor);
      if (++crossMonthGuard > 400) throw new Error("无法选择跨月 fixture 日期");
    }
    const fixtureNoteMarkdownA = `---
date: ${fixtureNoteSameDay}
---
# ${fixtureNotePhrase}_HEADING

${fixtureNotePhrase}_A

:::note
${fixtureNotePhrase}_ADMONITION
:::

:spoiler[${fixtureNotePhrase}_SPOILER]

Inline $E = mc^2$.
`;
    const fixtureNoteMarkdownB = `---
date: "${fixtureNoteSameDay}"
---
${fixtureNotePhrase}_B
`;
    const fixtureNoteMarkdownC = `---
date: ${fixtureNoteCrossMonth}
---
${fixtureNotePhrase}_C
`;
    let bannerAsset = null;
    let shareAsset = null;
    let expectedCounts = null;
    for (const file of [aboutFileEn, postFile, postFileB, draftFile, projectFile, projectFileB, postFileEn, projectFileEn, postFileKo, projectFileKo, noteFileA, noteFileB, noteFileC, bannerFile, shareFile]) {
      if (fs.existsSync(file)) fail(theme, `fixture 文件名与主题已有文件冲突：${path.relative(themeDir, file)}`);
    }
    try {
    fs.writeFileSync(aboutFileEn, `---\nlang: en\ntranslationOf: about\n---\n${fixtureAboutEn}\n`);
    fs.writeFileSync(postFile, fixtureMarkdown);
    fs.writeFileSync(postFileB, fixtureMarkdownB);
    fs.writeFileSync(
      draftFile,
      `---\ntitle: Colophon Check Draft Fixture\npublished: 2025-06-01\ndraft: true\ndescription: ${fixtureDraftPhrase}\ntags:\n  - check\ncover: ""\n---\n${fixtureDraftPhrase}\n`,
    );
    fs.writeFileSync(projectFile, fixtureProjectMarkdown);
    fs.writeFileSync(projectFileB, fixtureProjectMarkdownB);
    fs.writeFileSync(postFileEn, fixtureMarkdownEn);
    fs.writeFileSync(projectFileEn, fixtureProjectMarkdownEn);
    fs.writeFileSync(postFileKo, fixtureMarkdownKo);
    fs.writeFileSync(projectFileKo, fixtureProjectMarkdownKo);
    fs.mkdirSync(notesDirPath, { recursive: true });
    fs.writeFileSync(noteFileA, fixtureNoteMarkdownA);
    fs.writeFileSync(noteFileB, fixtureNoteMarkdownB);
    fs.writeFileSync(noteFileC, fixtureNoteMarkdownC);
    if (profileBackup) {
      const profile = JSON.parse(profileBackup);
      profile.social = Array.isArray(profile.social) ? profile.social : [];
      profile.social = profile.social.filter(
        (item) => !["微信", "WeChat", "Steam", "Unknown"].includes(String(item?.name)),
      );
      profile.social.push(
        { name: "微信", url: "colophon_check_wechat" },
        { name: "Steam", url: "https://steamcommunity.com/id/colophon-check" },
        { name: "Unknown", url: "https://example.com/colophon-check" },
        { name: "BadLink", url: "/\\evil.example/bad" },
      );
      fs.writeFileSync(profileFile, JSON.stringify(profile, null, 2) + "\n");
    }
    const site = siteBackup ? JSON.parse(siteBackup) : {};
    const fixturePng = Buffer.from(fixturePngBase64, "base64");
    try {
      fs.mkdirSync(path.dirname(bannerFile), { recursive: true });
      if ((manifest.options ?? []).some((option) => option.key === "banner.src")) {
        fs.writeFileSync(bannerFile, fixturePng);
        bannerAsset = `/${fixtureBannerImage}`;
        site.banner = {
          ...(site.banner && typeof site.banner === "object" ? site.banner : {}),
          src: bannerAsset,
          position: "top",
        };
      }
      fs.writeFileSync(shareFile, fixturePng);
      shareAsset = `/${fixtureShareImage}`;
    } catch (error) {
      fail(
        theme,
        `无法生成临时图片 fixture（banner/share image）：${error instanceof Error ? error.message : String(error)}`,
      );
    }
    site.shareImage = shareAsset;
    site.postsPerPage = 1;
    fs.writeFileSync(siteFile, JSON.stringify(site, null, 2) + "\n");
    expectedCounts = {
      posts: countSourceEntries(path.join(themeDir, "src/content/posts"), true),
      projects: countSourceEntries(path.join(themeDir, "src/content/projects"), true),
      notes: countSourceEntries(notesDirPath, false),
      notesSameDay: 2,
      notesCrossMonth: 1,
      notesSameDayDate: fixtureNoteSameDay,
      notesCrossMonthDate: fixtureNoteCrossMonth,
    };

    const builds = rootOnly
      ? [{ label: "root", env: { SITE_URL: "https://example.github.io", BASE_PATH: "/" }, basePath: "/", expectRoot: false, bannerAsset, shareAsset, expectedCounts }]
      : [
          { label: "root", env: { SITE_URL: "https://example.github.io", BASE_PATH: "/" }, basePath: "/", expectRoot: false, bannerAsset, shareAsset, expectedCounts },
          { label: "subpath", env: { SITE_URL: "https://example.github.io/demo", BASE_PATH: "/demo/" }, basePath: "/demo/", expectRoot: true, bannerAsset, shareAsset, expectedCounts },
        ];
    for (const build of builds) {
      runBuild(theme, themeDir, manifest, build.env);
      checkBuilt(theme, themeDir, manifest, build);
      console.log(`✓ [${theme}] ${build.label} build (${build.basePath}) head / multilingual / markdown / social / timeline / notes / share / pagination`);
    }
    checkKatexOff(theme, themeDir, manifest);
    checkNotesEmpty(theme, themeDir, manifest);
    } finally {
      fs.rmSync(aboutFileEn, { force: true });
      fs.rmSync(postFile, { force: true });
      fs.rmSync(postFileB, { force: true });
      fs.rmSync(draftFile, { force: true });
      fs.rmSync(projectFile, { force: true });
      fs.rmSync(projectFileB, { force: true });
      fs.rmSync(postFileEn, { force: true });
      fs.rmSync(projectFileEn, { force: true });
      fs.rmSync(postFileKo, { force: true });
      fs.rmSync(projectFileKo, { force: true });
      fs.rmSync(noteFileA, { force: true });
      fs.rmSync(noteFileB, { force: true });
      fs.rmSync(noteFileC, { force: true });
      fs.rmSync(bannerFile, { force: true });
      fs.rmSync(shareFile, { force: true });
      if (profileBackup !== null) fs.writeFileSync(profileFile, profileBackup);
      if (siteBackup !== null) fs.writeFileSync(siteFile, siteBackup);
      else fs.rmSync(siteFile, { force: true });
    }
    console.log(`✓ [${theme}] PASS`);
  } finally {
    if (tmpRoot) {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
      activeWorkRoots.delete(tmpRoot);
    }
    fs.rmSync(lockFile, { force: true });
    activeLocks.delete(lockFile);
  }
}

for (const theme of ids) {
  try {
    await checkTheme(theme);
  } catch (error) {
    if (!(error instanceof Error && error.logged)) {
      console.error(`✗ [${theme}] ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    }
  }
}
