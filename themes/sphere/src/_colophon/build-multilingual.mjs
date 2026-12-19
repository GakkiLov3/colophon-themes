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
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { prepareGithubCards } from "./github-cards.mjs";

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

// Best-effort build-time GitHub card enrichment (shared floor). If an explicit map is supplied through the
// environment (tests/CI), keep it; otherwise fetch with short timeouts and never block the build on failures.
if (process.env.COLOPHON_GITHUB_CARDS === undefined) {
  try {
    const result = await prepareGithubCards({ root });
    process.env.COLOPHON_GITHUB_CARDS = JSON.stringify(result.cards);
    console.log(
      `[github-cards] ${Object.keys(result.cards).length} cards (${result.repos} referenced, ${result.fetched} fetched, ${result.failed} fallback)`,
    );
  } catch {
    process.env.COLOPHON_GITHUB_CARDS = "{}";
  }
}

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
 * 非默认语言会把整套 Astro 产物再构建一遍；_astro 里的字体/JS/CSS 大多数与默认语言内容相同。
 * 将这些资源按「归一化后的内容」去重到站点根 dist/_astro，并把该语言 HTML/CSS/JS 里的
 * 资源地址与文件名改到根副本，避免每种语言各复制一份（多语言站点体积不再随语言数线性膨胀）。
 */

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

/**
 * Vite 的 modulepreload helper 会在运行时拼接资源前缀（如 function(l){return"/demo/en/"+l}）。
 * 这些预加载/动态 import 的依赖都已去重到站点根 _astro，helper 的前缀也必须换成站点根 base；
 * 只改「函数体直接返回 base + 参数」的资源拼接 helper，不碰 url-utils 等用当前语言 base 生成页面链接的代码。
 */
function rewriteRuntimeAssetBase(text, langBase, rootBasePath) {
  if (!langBase || langBase === rootBasePath) return text;
  const base = escapeRegExp(langBase);
  const quote = `(["'\`])`;
  const fnPattern = new RegExp(
    `(function\\s*\\(\\s*([A-Za-z_$][\\w$]*)\\s*\\)\\s*\\{\\s*return\\s*)${quote}${base}\\3(\\s*\\+\\s*\\2\\b)`,
    "g",
  );
  let out = text.replace(fnPattern, (_match, head, _param, _quote, tail) => `${head}"${rootBasePath}"${tail}`);
  const arrowPattern = new RegExp(
    `((?:\\(\\s*([A-Za-z_$][\\w$]*)\\s*\\)|([A-Za-z_$][\\w$]*))\\s*=>\\s*)${quote}${base}\\4(\\s*\\+\\s*(?:\\2|\\3)\\b)`,
    "g",
  );
  out = out.replace(arrowPattern, (_match, head, _p2, _p3, _quote, tail) => `${head}"${rootBasePath}"${tail}`);
  return out;
}

function dedupeLanguageAssets(langDir, langBase) {
  const rootAssets = path.join(outDir, "_astro");
  const langAssets = path.join(langDir, "_astro");
  if (!fs.existsSync(langAssets)) return;

  const langPrefix = langBase.replace(/\/?$/, "/") + "_astro/";
  const rootPrefix = `${basePath.replace(/\/+$/, "")}/_astro/`;
  const textAssetExts = new Set([".css", ".js", ".mjs", ".json", ".xml"]);
  const rewrite = (text) =>
    !langPrefix || langPrefix === rootPrefix ? text : text.split(langPrefix).join(rootPrefix);

  const listFiles = (dir, base = dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...listFiles(full, base));
      else out.push(path.relative(base, full).split(path.sep).join("/"));
    }
    return out;
  };

  // 根目录已有资源（默认语言产物）的内容索引：按归一化后的字节内容找同内容副本。
  const existingRootRels = new Set(fs.existsSync(rootAssets) ? listFiles(rootAssets) : []);
  const rootIndex = new Map();
  if (fs.existsSync(rootAssets)) {
    for (const rel of existingRootRels) {
      const full = path.join(rootAssets, rel);
      if (!fs.statSync(full).isFile()) continue;
      const key = sha256(fs.readFileSync(full));
      if (!rootIndex.has(key)) rootIndex.set(key, rel);
    }
  }

  const mapping = new Map(); // 语言内相对资源名 -> 根 _astro 中规范资源名
  const movedRootFiles = []; // 本次从语言目录搬到根的资源文件（后续需继续改写其中的相对引用）
  const kept = [];
  for (const rel of listFiles(langAssets)) {
    const src = path.join(langAssets, rel);
    if (!fs.statSync(src).isFile()) continue;
    const original = fs.readFileSync(src);
    const isTextAsset = textAssetExts.has(path.extname(rel));
    const raw = isTextAsset ? original.toString("utf8") : null;
    const normalizedText =
      raw === null ? null : rewriteRuntimeAssetBase(rewrite(raw), langBase, basePath);
    const data = normalizedText === null ? original : Buffer.from(normalizedText);
    const canonical = rootIndex.get(sha256(data));
    if (canonical) {
      // 内容相同（即使 hash 文件名不同）：复用根副本，删掉语言副本并登记文件名映射。
      mapping.set(rel, canonical);
      fs.rmSync(src);
      continue;
    }
    const dest = path.join(rootAssets, rel);
    if (fs.existsSync(dest)) {
      // 同名但内容不同（极少见）：保留语言副本，不移动也不重写它的直接地址。
      if (isTextAsset) fs.writeFileSync(src, original);
      kept.push(rel);
      continue;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, data);
    rootIndex.set(sha256(data), rel);
    mapping.set(rel, rel);
    movedRootFiles.push({ path: dest, isTextAsset });
    fs.rmSync(src);
  }

  const makePatcher = (entries, includeAbsolute) => {
    const changedNames = entries.filter(([rel, canonical]) => rel !== canonical);
    return (text) => {
      let out = rewriteRuntimeAssetBase(text, langBase, basePath);
      if (includeAbsolute) {
        // 先替换完整语言资源前缀，再替换 JS 里相对 import 的旧 hash 文件名。
        for (const [rel, canonical] of entries) {
          out = out.split(`${langPrefix}${rel}`).join(`${rootPrefix}${canonical}`);
        }
      }
      for (const [rel, canonical] of changedNames) {
        out = out.split(rel).join(canonical);
      }
      return out;
    };
  };

  // 第一轮：把 moved 到根的资源里的相对引用改到已确定的规范文件名，
  // 这样内容相同但 hash 名不同的 chunk 才能暴露出来并按内容合并。
  const preliminaryPatch = makePatcher([...mapping.entries()], true);
  for (const file of movedRootFiles) {
    if (!file.isTextAsset) continue;
    const text = fs.readFileSync(file.path, "utf8");
    const next = preliminaryPatch(text);
    if (next !== text) fs.writeFileSync(file.path, next);
  }

  // 根目录内内容去重：只合并包含本次新搬入文件的组，规范副本优先选调用前已存在的根文件，
  // 这样默认语言与先前语言的引用保持不变；其余旧文件名映射到规范名。
  const rootRenames = new Map();
  const allRootRels = fs.existsSync(rootAssets) ? listFiles(rootAssets) : [];
  const byContent = new Map();
  for (const rel of allRootRels) {
    const full = path.join(rootAssets, rel);
    if (!fs.statSync(full).isFile()) continue;
    const key = sha256(fs.readFileSync(full));
    const group = byContent.get(key) ?? [];
    group.push(rel);
    byContent.set(key, group);
  }
  for (const group of byContent.values()) {
    if (group.length < 2) continue;
    const existing = group.filter((rel) => existingRootRels.has(rel)).sort();
    const fresh = group.filter((rel) => !existingRootRels.has(rel)).sort();
    if (fresh.length === 0) continue; // 默认语言自身已有重复，不在本次合并范围
    const canonical = existing[0] ?? fresh[0];
    for (const rel of fresh) {
      if (rel === canonical) continue;
      rootRenames.set(rel, canonical);
      fs.rmSync(path.join(rootAssets, rel), { force: true });
    }
    // 若同组有多个已存在副本，保留它们（默认构建既有产物），只把新副本并入首个规范名。
    for (const rel of existing) {
      if (rel !== canonical && rootRenames.has(rel)) rootRenames.delete(rel);
    }
  }

  if (rootRenames.size > 0) {
    for (const file of movedRootFiles) {
      const rel = path.relative(rootAssets, file.path).split(path.sep).join("/");
      if (rootRenames.has(rel)) continue;
      if (!file.isTextAsset) continue;
      const text = fs.readFileSync(file.path, "utf8");
      let next = text;
      for (const [from, to] of rootRenames) next = next.split(from).join(to);
      if (next !== text) fs.writeFileSync(file.path, next);
    }
    // 根目录里已被本次合并引用的文本资源也同步改名。
    for (const rel of listFiles(rootAssets)) {
      if (!textAssetExts.has(path.extname(rel))) continue;
      const full = path.join(rootAssets, rel);
      if (!fs.statSync(full).isFile()) continue;
      const text = fs.readFileSync(full, "utf8");
      let next = text;
      for (const [from, to] of rootRenames) next = next.split(from).join(to);
      if (next !== text) fs.writeFileSync(full, next);
    }
    for (const [rel, canonical] of [...mapping.entries()]) {
      let resolved = canonical;
      const visited = new Set();
      while (rootRenames.has(resolved) && !visited.has(resolved)) {
        visited.add(resolved);
        resolved = rootRenames.get(resolved);
      }
      mapping.set(rel, resolved);
    }
  }

  const finalEntries = [...mapping.entries()];
  const patchText = makePatcher(finalEntries, true);
  for (const file of movedRootFiles) {
    if (rootRenames.has(path.relative(rootAssets, file.path).split(path.sep).join("/"))) continue;
    if (!file.isTextAsset) continue;
    const text = fs.readFileSync(file.path, "utf8");
    const next = patchText(text);
    if (next !== text) fs.writeFileSync(file.path, next);
  }

  const exts = new Set([".html", ".css", ".js", ".mjs", ".json", ".xml"]);
  const patch = (file) => {
    const text = fs.readFileSync(file, "utf8");
    const next = patchText(text);
    if (next !== text) fs.writeFileSync(file, next);
  };
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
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
  if (movedRootFiles.length > 0 || finalEntries.length > 0) prune(langAssets);
  if (fs.existsSync(langAssets) && fs.readdirSync(langAssets).length === 0) fs.rmdirSync(langAssets);
  if (kept.length > 0) {
    // 保留的文件仍在语言目录，其他语言文件对它们的引用需要保持原前缀，不必额外处理。
  }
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
  const rootShards = fs.existsSync(outDir)
    ? fs.readdirSync(outDir).filter((name) => /^sitemap-\d+\.xml$/.test(name)).sort()
    : [];
  const main = path.join(outDir, rootShards[0] ?? "sitemap-0.xml");
  if (!fs.existsSync(main)) return;
  let xml = fs.readFileSync(main, "utf8");
  for (const code of codes) {
    const dir = path.join(outDir, code);
    if (!fs.existsSync(dir)) continue;
    const shards = fs.readdirSync(dir).filter((name) => /^sitemap-\d+\.xml$/.test(name)).sort();
    for (const shard of shards) {
      const extra = path.join(dir, shard);
      const urls = [...fs.readFileSync(extra, "utf8").matchAll(/<url>[\s\S]*?<\/url>/g)].map((match) => match[0]);
      if (urls.length > 0) xml = xml.replace("</urlset>", `${urls.join("\n")}\n</urlset>`);
    }
    for (const file of [...shards, "sitemap-index.xml"]) {
      fs.rmSync(path.join(dir, file), { force: true });
    }
  }
  fs.writeFileSync(main, xml);
}

fs.rmSync(path.join(root, ".build"), { recursive: true, force: true });
