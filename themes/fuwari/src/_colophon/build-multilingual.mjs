#!/usr/bin/env node
/**
 * Shared multilingual site builder for all Colophon themes.
 *
 * One copy of content (src/content/*); one shell build per declared language:
 *   - default language -> dist/          (/posts/x/)
 *   - other languages   -> dist/<code>/  (/en/posts/x/)
 *
 * Language list comes from .site.json#languages (synced into student repos),
 * default language from src/data/site.json#lang. Pagefind is indexed per
 * language when the package is installed; themes without pagefind skip it.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  } catch {
    return fallback;
  }
};

const site = readJson("src/data/site.json", {});
const manifest = readJson(".site.json", {});
const fallback = typeof site.lang === "string" && site.lang ? site.lang : "zh_CN";
const fromEnv = (process.env.SITE_LANGUAGES ?? "")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);
const declared =
  fromEnv.length > 0
    ? fromEnv
    : Array.isArray(manifest.languages)
      ? manifest.languages.filter((item) => typeof item === "string" && item)
      : [];
const languages = declared.length > 0 ? [...new Set([fallback, ...declared])] : [fallback];
const defaultLanguage = fallback;

const baseInput = process.env.BASE_PATH || "/";
const basePath = baseInput.endsWith("/") ? baseInput : `${baseInput}/`;
const outDir = process.env.SITE_OUT_DIR || "dist";

const bin = (name) => {
  const local = path.join(root, "node_modules", ".bin", name);
  return fs.existsSync(local) ? local : null;
};

const run = (command, args, env) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))));
  });

/** Make root-absolute content URLs (/uploads/x.png, /posts/y/) respect the current base. */
const rewriteRootUrls = async (dir, basePathForLanguage) => {
  const base = basePathForLanguage.replace(/\/+$/, "");
  const siteRootBase = basePath.replace(/\/+$/, "");
  if (!base && !siteRootBase) return;
  const prefix = `${base}/`;
  const siteRootPrefix = siteRootBase ? `${siteRootBase}/` : "";
  // 学生/主题写出的根相对地址先看是否已经带站点根 base（/demo/...）或完整含语言前缀，
  // 避免子路径站点在非默认语言壳里被拼成 /demo/en/demo/...。
  const addBase = (value) => {
    if (!value.startsWith("/") || value.startsWith("//")) return value;
    if (siteRootBase && (value === siteRootBase || value.startsWith(siteRootPrefix))) return value;
    if (value === base || value.startsWith(prefix)) return value;
    return `${base}${value}`;
  };
  const exts = new Set([".html", ".css"]);

  const patch = async (file) => {
    const before = await fs.promises.readFile(file, "utf8");
    let out = before;
    // Language switcher hrefs are already computed by languagePath() for the target
    // language and site root base; never run them through the current shell's base rewrite.
    const protectedBlocks = [];
    out = out.replace(/<nav\b[^>]*data-colophon-language-switcher[^>]*>[\s\S]*?<\/nav>/g, (block) => {
      const token = `@@COLOPHON_LANG_SWITCHER_${protectedBlocks.length}@@`;
      protectedBlocks.push(block);
      return token;
    });
    out = out.replace(/(href|src|action)="(\/(?!\/)[^"]*)"/g, (_, attr, value) => `${attr}="${addBase(value)}"`);
    out = out.replace(/(srcset|imagesrcset)="([^"]*)"/g, (_, attr, value) => {
      const next = value.replace(/(^|,\s*)(\/(?!\/)[^\s,]*)/g, (_match, sep, p) => sep + addBase(p));
      return `${attr}="${next}"`;
    });
    out = out.replace(/url\(\s*(\/(?!\/)[^)]*?)\s*\)/g, (_, value) => `url(${addBase(value)})`);
    protectedBlocks.forEach((block, index) => {
      out = out.replace(`@@COLOPHON_LANG_SWITCHER_${index}@@`, block);
    });
    if (out !== before) await fs.promises.writeFile(file, out);
  };

  const walk = async (input) => {
    for (const entry of await fs.promises.readdir(input, { withFileTypes: true })) {
      const full = path.join(input, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (exts.has(path.extname(entry.name))) await patch(full);
    }
  };

  await walk(path.join(root, dir));
};

const build = async (language, target, basePathForLanguage) => {
  console.log(`\n▶ building ${language} → ${target} (base ${basePathForLanguage})`);
  const astroBin = bin("astro");
  if (!astroBin) throw new Error("astro binary not found in node_modules/.bin — run install first");
  await run(astroBin, ["build"], {
    SITE_LANG: language,
    SITE_LANGUAGES: languages.join(","),
    BASE_PATH: basePathForLanguage,
    SITE_OUT_DIR: target,
  });
  await rewriteRootUrls(target, basePathForLanguage);
  const pagefindBin = bin("pagefind");
  if (pagefindBin) {
    await run(pagefindBin, ["--site", target]);
  }
};

const targets = languages.map((code) => ({
  code,
  dir: code === defaultLanguage ? outDir : path.join(".build", code),
  base: code === defaultLanguage ? basePath : `${basePath}${code}/`,
}));

fs.rmSync(path.join(root, ".build"), { recursive: true, force: true });
fs.rmSync(path.join(root, outDir), { recursive: true, force: true });

// Astro cannot build concurrent languages in one project (.astro cache collision)
for (const target of targets) {
  await build(target.code, target.dir, target.base);
}

/**
 * 非默认语言会把整套 Astro 产物再构建一遍；_astro 里的字体/JS/CSS 大多数与默认语言逐字节相同。
 * 将这些资源去重到站点根 dist/_astro，并把该语言 HTML/CSS/JS 里的资源地址改回站点根，
 * 避免每种语言各复制一份（多语言站点体积不再随语言数线性膨胀）。
 */
function dedupeLanguageAssets(langDir, langBase) {
  const rootAssets = path.join(outDir, "_astro");
  const langAssets = path.join(langDir, "_astro");
  if (!fs.existsSync(langAssets)) return;

  const langPrefix = langBase.replace(/\/?$/, "/") + "_astro/";
  const rootPrefix = `${basePath.replace(/\/?$/, "")}/_astro/`;
  const textAssetExts = new Set([".css", ".js", ".mjs", ".json", ".xml"]);
  const rewrite = (text) => {
    if (!langPrefix || langPrefix === rootPrefix) return text;
    return text.split(langPrefix).join(rootPrefix);
  };

  const listFiles = (dir, base = dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...listFiles(full, base));
      else out.push(path.relative(base, full).split(path.sep).join("/"));
    }
    return out;
  };

  const moved = [];
  const kept = [];
  for (const rel of listFiles(langAssets)) {
    const src = path.join(langAssets, rel);
    const dest = path.join(rootAssets, rel);
    const isTextAsset = textAssetExts.has(path.extname(rel));
    const raw = isTextAsset ? fs.readFileSync(src, "utf8") : null;
    const data = raw !== null ? Buffer.from(rewrite(raw)) : fs.readFileSync(src);
    const exists = fs.existsSync(dest) && fs.statSync(dest).isFile();
    if (exists && data.equals(fs.readFileSync(dest))) {
      fs.rmSync(src);
      moved.push(rel);
    } else if (!exists) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, data);
      fs.rmSync(src);
      moved.push(rel);
    } else {
      if (raw !== null) fs.writeFileSync(src, data);
      kept.push(rel);
    }
  }

  const allMoved = kept.length === 0 && moved.length > 0;
  const replacements = allMoved
    ? [[langPrefix, rootPrefix]]
    : moved.map((rel) => [`${langPrefix}${rel}`, `${rootPrefix}${rel}`]);
  if (replacements.length === 0) return;

  const exts = new Set([".html", ".css", ".js", ".mjs", ".json", ".xml"]);
  const patch = (file) => {
    const text = fs.readFileSync(file, "utf8");
    let next = text;
    for (const [from, to] of replacements) {
      if (!from || from === to) continue;
      next = next.split(from).join(to);
      const fromNoLead = from.replace(/^\//, "");
      const toNoLead = to.replace(/^\//, "");
      if (fromNoLead !== from) next = next.split(fromNoLead).join(toNoLead);
    }
    if (next !== text) fs.writeFileSync(file, next);
  };
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (full === langAssets) continue;
        walk(full);
      } else if (exts.has(path.extname(entry.name))) {
        patch(full);
      }
    }
  };
  walk(langDir);

  const prune = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const full = path.join(dir, entry.name);
      prune(full);
      if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
    }
  };
  if (moved.length > 0) prune(langAssets);
  if (fs.existsSync(langAssets) && fs.readdirSync(langAssets).length === 0) fs.rmdirSync(langAssets);
}
for (const target of targets) {
  if (target.code === defaultLanguage) continue;
  dedupeLanguageAssets(target.dir, target.base);
  const dest = path.join(outDir, target.code);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(target.dir, dest, { recursive: true });
  fs.rmSync(target.dir, { recursive: true, force: true });
}

for (const target of targets) {
  if (target.code === defaultLanguage) continue;
  const robotsFile = path.join(outDir, target.code, "robots.txt");
  if (!fs.existsSync(robotsFile)) continue;
  const langPrefix = `${basePath.replace(/\/+$/, "")}/${target.code}/sitemap-index.xml`;
  const rootPrefix = `${basePath.replace(/\/+$/, "")}/sitemap-index.xml`;
  const before = fs.readFileSync(robotsFile, "utf8");
  const after = before.replace(langPrefix, rootPrefix);
  if (after !== before) fs.writeFileSync(robotsFile, after);
}

mergeSitemaps(targets.filter((target) => target.code !== defaultLanguage).map((target) => target.code));

function mergeSitemaps(codes) {
  const main = path.join(outDir, "sitemap-0.xml");
  if (!fs.existsSync(main)) return;
  let xml = fs.readFileSync(main, "utf8");
  for (const code of codes) {
    const dir = path.join(outDir, code);
    const extra = path.join(dir, "sitemap-0.xml");
    if (fs.existsSync(extra)) {
      const urls = [...fs.readFileSync(extra, "utf8").matchAll(/<url>[\s\S]*?<\/url>/g)].map((match) => match[0]);
      xml = xml.replace("</urlset>", `${urls.join("\n")}\n</urlset>`);
    }
    for (const file of ["sitemap-0.xml", "sitemap-index.xml"]) {
      fs.rmSync(path.join(dir, file), { force: true });
    }
  }
  fs.writeFileSync(main, xml);
}

fs.rmSync(path.join(root, ".build"), { recursive: true, force: true });
