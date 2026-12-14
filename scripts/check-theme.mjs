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
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHARED = path.join(ROOT, "_shared");
const THEMES = path.join(ROOT, "themes");
const fixtureName = "zz-colophon-check-fixture";
const fixturePhrase = "COLOPHON_CHECK_FIXTURE";
const fixtureMarkdown = `---
title: Colophon Check Fixture
published: 2026-01-01
description: ${fixturePhrase} description
tags:
  - check
cover: ""
---
:::note
${fixturePhrase}_ADMONITION
:::

> [!TIP]
${fixturePhrase}_GITHUB_ALERT

::github{repo="GakkiLov3/colophon"}
::video{src="https://www.youtube.com/watch?v=dQw4w9WgXcQ"}
::video{src="https://www.bilibili.com/video/BV1xx411c7mD"}
::video{src="https://example.com/not-a-video"}
:spoiler[${fixturePhrase}_SPOILER]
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
    const dest = path.join(destDir, rel);
    if (!fs.existsSync(dest)) fail(theme, `src/_colophon/${rel} 缺失，请运行 pnpm sync:kit`);
    if (!fs.readFileSync(path.join(SHARED, rel)).equals(fs.readFileSync(dest))) {
      fail(theme, `src/_colophon/${rel} 与 _shared/${rel} 不一致，请运行 pnpm sync:kit`);
    }
  }
  for (const rel of destFiles) {
    if (!sharedFiles.includes(rel)) fail(theme, `src/_colophon/${rel} 是多余文件，请运行 pnpm sync:kit`);
  }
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
    if (dictStart >= 0 && dictEnd > dictStart) {
      // Ensure every theme-owned key is a complete [zh_CN, en] pair.
      const lines = source.slice(dictStart, dictEnd).split(/\r?\n/);
      for (const line of lines) {
        const m = line.match(/^\s*([A-Za-z0-9_]+)\s*:\s*\[(.*)\]/);
        if (!m) continue;
        const quoted = [...m[2].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]);
        warnOrFail(theme, quoted.length === 2 && quoted[0].trim() && quoted[1].trim(), `i18n 键 ${m[1]} 的 zh_CN / en 不完整`);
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
  warnOrFail(theme, ["npm", "pnpm", "bun"].includes(manifest.build?.packageManager), ".site.json#build.packageManager 无效");
  warnOrFail(theme, !!manifest.build?.command && !!manifest.build?.output, ".site.json#build 缺少 command/output");
  warnOrFail(theme, Array.isArray(manifest.languages) && manifest.languages.includes("zh_CN") && manifest.languages.includes("en"), "languages 必须至少包含 zh_CN 与 en");
  warnOrFail(theme, Array.isArray(manifest.routes), "routes 必须是数组");
  const routePaths = manifest.routes.map((r) => r.path);
  for (const required of ["/", "/archive/", "/tags/", "/projects/", "/about/"]) {
    warnOrFail(theme, routePaths.includes(required), `routes 缺少必需路由 ${required}`);
  }
  warnOrFail(theme, manifest.capabilities && typeof manifest.capabilities === "object", "capabilities 必须是对象");
  warnOrFail(theme, typeof manifest.capabilities?.catalog === "number", "capabilities.catalog 必须是数字");
  warnOrFail(theme, Array.isArray(manifest.capabilities?.provides), "capabilities.provides 必须是数组");
  const provided = new Set(manifest.capabilities.provides);
  for (const option of manifest.options ?? []) {
    warnOrFail(theme, typeof option.key === "string" && option.key, "option 缺少 key");
    warnOrFail(theme, ["number", "string", "boolean", "select"].includes(option.type), `option ${option.key} 类型无效`);
    if (option.requires) {
      warnOrFail(theme, provided.has(option.requires), `option ${option.key} 依赖能力 ${option.requires}，但 capabilities.provides 未声明`);
    }
  }

  const requiredFiles = [
    ["src/pages/archive.astro", "src/pages/archive/index.astro"],
    ["src/pages/about.astro", "src/pages/about/index.astro"],
    ["src/pages/projects.astro", "src/pages/projects/index.astro"],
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
  const result = spawnSync(manifest.build.command, {
    cwd: themeDir,
    shell: true,
    encoding: "utf8",
    env: { ...process.env, ...env },
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) {
    const tail = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.split("\n").slice(-40).join("\n");
    fail(theme, `构建失败（${manifest.build.command}，BASE_PATH=${env.BASE_PATH}）：\n${tail}`);
  }
}

function walkHtml(dir) {
  return relList(dir).filter((f) => f.endsWith(".html"));
}

function checkHead(theme, file, label, { is404 = false, basePath = "/" } = {}) {
  const html = fs.readFileSync(file, "utf8");
  warnOrFail(theme, html.trimEnd().endsWith("</html>"), `${label}: 响应必须以 </html> 收尾`);
  warnOrFail(theme, /<link[^>]+rel="canonical"[^>]+href="https:\/\/[^"]+"/.test(html), `${label}: 缺少绝对 canonical`);
  const ld = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>/g) ?? [];
  warnOrFail(theme, ld.length === 1, `${label}: JSON-LD 数量应为 1，实际 ${ld.length}`);
  const ogMatch = html.match(/property="og:image"\s+content="(https:\/\/[^"]+)"/);
  warnOrFail(theme, !!ogMatch, `${label}: 缺少绝对 og:image`);
  if (ogMatch && basePath !== "/") {
    warnOrFail(theme, ogMatch[1].includes(basePath.replace(/\/+$/, "") + "/"), `${label}: 子路径 og:image 未包含 ${basePath}`);
  }
  warnOrFail(theme, /name="theme-color"/.test(html), `${label}: 缺少 theme-color`);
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

function checkBuilt(theme, themeDir, manifest, { basePath, expectRoot }) {
  const outDir = path.join(themeDir, manifest.build.output || "dist");
  warnOrFail(theme, fs.existsSync(outDir), `构建输出目录不存在：${manifest.build.output}`);

  const defaultLang = manifest.languages[0] || "zh_CN";
  const topics = ["", ...manifest.languages.filter((l) => l !== defaultLang).map((l) => `${l}/`)];
  const pageChecks = [
    ["index.html", "首页"],
    ["posts/" + fixtureName + "/index.html", "示例文章"],
    ["projects/index.html", "作品列表"],
    ["about/index.html", "关于页"],
    ["archive/index.html", "归档页"],
    ["tags/index.html", "标签索引"],
    ["404.html", "404 页面"],
  ];

  let rootIndexHtml = "";
  for (const prefix of topics) {
    const lang = prefix ? prefix.replace(/\/$/, "") : defaultLang;
    for (const [rel, label] of pageChecks) {
      const file = path.join(outDir, prefix + rel);
      if (!fs.existsSync(file)) fail(theme, `[${lang}] 缺少构建产物 ${prefix}${rel}（${label}）`);
      const is404 = rel === "404.html";
      const html = checkHead(theme, file, `[${lang}] ${prefix}${rel}`, { is404, basePath });
      if (rel === "index.html" && !prefix) rootIndexHtml = html;
      if (rel === "about/index.html" && !prefix) {
        const aboutSrc = fs.readFileSync(path.join(themeDir, "src/content/spec/about.md"), "utf8");
        const phrase = aboutSrc
          .replace(/^---[\s\S]*?---\s*/, "")
          .split(/\r?\n/)
          .map((l) => l.replace(/[`*_>#-]/g, "").trim())
          .find((l) => l.length >= 6) || "";
        warnOrFail(theme, !!phrase && html.includes(phrase), `关于页没有渲染 src/content/spec/about.md（找不到「${phrase}」）`);
      }
      if (prefix) {
        warnOrFail(theme, html.includes("data-colophon-language-switcher"), `[${lang}] 页脚缺少语言切换器`);
      }
    }
    const indexHtml = fs.readFileSync(path.join(outDir, prefix + "index.html"), "utf8");
    const archivePageHtml = fs.readFileSync(path.join(outDir, prefix + "archive/index.html"), "utf8");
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
      warnOrFail(theme, fs.existsSync(path.join(outDir, prefix + rel)), `[${lang}] 缺少 ${prefix}${rel}`);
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
    `${fixturePhrase}_GITHUB_ALERT`,
    `${fixturePhrase}_SPOILER`,
  ]) {
    warnOrFail(theme, fixtureHtml.includes(needle), `通用 Markdown 渲染缺失：${needle}`);
  }
  const cssFiles = relList(outDir).filter((f) => f.endsWith(".css") && !f.includes("pagefind/"));
  const cssBlob = cssFiles.map((f) => fs.readFileSync(path.join(outDir, f), "utf8")).join("\n");
  for (const needle of [".colophon-admonition", ".colophon-video", ".colophon-spoiler", ".colophon-github-card"]) {
    warnOrFail(theme, cssBlob.includes(needle), `共享 Markdown 样式缺失：${needle}`);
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

  // Archive timeline contains posts + projects.
  const archiveHtml = fs.readFileSync(path.join(outDir, "archive/index.html"), "utf8");
  warnOrFail(theme, /data-timeline="posts"/.test(archiveHtml), "归档页缺少文章时间线");
  warnOrFail(theme, /data-timeline="projects"/.test(archiveHtml), "归档页缺少作品时间线");
  const projectSrc = fs.readFileSync(path.join(themeDir, "src/content/projects/sample-project.md"), "utf8");
  const projectTitle = (projectSrc.match(/^title:\s*(.+)$/m)?.[1] || "").replace(/^["']|["']$/g, "").trim();
  warnOrFail(theme, !projectTitle || archiveHtml.includes(projectTitle), `归档页没有包含作品「${projectTitle}」`);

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

async function checkTheme(theme) {
  const themeDir = path.join(THEMES, theme);
  if (!fs.existsSync(themeDir)) fail(theme, `主题目录不存在：themes/${theme}`);
  console.log(`\n=== check:theme ${theme} ===`);
  const lockFile = path.join(os.tmpdir(), `colophon-check-${theme}.lock`);
  try {
    fs.writeFileSync(lockFile, String(process.pid), { flag: "wx" });
  } catch {
    fail(theme, `已有另一个 check-theme 进程在检查 ${theme}；请等待它结束（锁：${lockFile}）`);
  }
  try {
    const manifest = staticChecks(theme, themeDir);
    console.log(`✓ [${theme}] static contract + shared kit sync + i18n coverage`);

    const postFile = path.join(themeDir, "src/content/posts", `${fixtureName}.md`);
    const profileFile = path.join(themeDir, "src/data/profile.json");
    const profileBackup = fs.existsSync(profileFile) ? fs.readFileSync(profileFile, "utf8") : null;
    try {
    fs.writeFileSync(postFile, fixtureMarkdown);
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
      );
      fs.writeFileSync(profileFile, JSON.stringify(profile, null, 2) + "\n");
    }

    const builds = rootOnly
      ? [{ label: "root", env: { SITE_URL: "https://example.github.io", BASE_PATH: "/" }, basePath: "/", expectRoot: false }]
      : [
          { label: "root", env: { SITE_URL: "https://example.github.io", BASE_PATH: "/" }, basePath: "/", expectRoot: false },
          { label: "subpath", env: { SITE_URL: "https://example.github.io/demo", BASE_PATH: "/demo/" }, basePath: "/demo/", expectRoot: true },
        ];
    for (const build of builds) {
      runBuild(theme, themeDir, manifest, build.env);
      checkBuilt(theme, themeDir, manifest, build);
      console.log(`✓ [${theme}] ${build.label} build (${build.basePath}) head / multilingual / markdown / social / timeline`);
    }
    } finally {
      fs.rmSync(postFile, { force: true });
      if (profileBackup !== null) fs.writeFileSync(profileFile, profileBackup);
    }
    console.log(`✓ [${theme}] PASS`);
  } finally {
    fs.rmSync(lockFile, { force: true });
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
