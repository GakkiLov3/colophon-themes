// 把构建产物里的根绝对路径（/blog、/ui.svg …）加上 BASE_PATH。
// 只有 .site.json 声明 "rewriteBase": true 的主题才需要它。
// Astro 已为 /_astro/ 等产物加 base，因此本脚本必须幂等：已带 base 的路径不重复添加。
import { existsSync, readFileSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const rawBase = (process.env.BASE_PATH || "/").trim();
const base = rawBase === "/" ? "" : rawBase.replace(/\/+$/, "");
if (!base) process.exit(0);
if (!base.startsWith("/")) {
  console.error(`colophon-base: BASE_PATH must start with "/": ${rawBase}`);
  process.exit(1);
}

const prefix = base + "/";
const addBase = (p) => (p === base || p.startsWith(prefix) ? p : base + p);

function outputDir() {
  if (process.env.OUT_DIR && process.env.OUT_DIR.trim()) return process.env.OUT_DIR.trim();
  try {
    const manifest = JSON.parse(readFileSync(".site.json", "utf8"));
    if (manifest?.build?.output) return String(manifest.build.output);
  } catch {
    // fall back to dist; missing .site.json is fine in fixture tests
  }
  return "dist";
}

const root = path.resolve(outputDir());
if (!existsSync(root)) {
  console.error(`colophon-base: build output directory not found: ${root} (check .site.json#build.output or OUT_DIR)`);
  process.exit(1);
}

const exts = new Set([".html", ".htm", ".css", ".xml", ".js", ".mjs", ".json"]);
const assetLike = /^\/(?!\/)(?:[^\s"'`<>()]*(?:\.(?:svg|png|jpe?g|webp|gif|avif|ico|css|m?js|json|xml|woff2?|ttf|otf|mp3|mp4|webm)|#|\?))[^\s"'`<>()]*$/i;

function rewriteCss(text) {
  return text.replace(/url\(\s*(?:"(\/(?!\/)[^"]*)"|'(\/(?!\/)[^']*)'|(\/(?!\/)[^)\s]*))\s*\)/g, (m, dq, sq, bare) => {
    const raw = dq ?? sq ?? bare;
    const quote = dq !== undefined ? '"' : sq !== undefined ? "'" : "";
    return `url(${quote}${addBase(raw)}${quote})`;
  });
}

function rewriteHtml(text) {
  let out = text.replace(/(\b(?:href|src|action|poster)\s*=\s*)(["'])(\/(?!\/)[^"']*)\2/gi, (m, pre, q, p) => `${pre}${q}${addBase(p)}${q}`);
  out = out.replace(/(\b(?:href|src|action|poster)\s*=\s*)(\/(?!\/)[^\s"'=<>`]+)/gi, (m, pre, p) => `${pre}${addBase(p)}`);
  out = out.replace(/(\b(?:srcset|imagesrcset)\s*=\s*)(["'])([^"']*)\2/gi, (m, pre, q, value) => {
    const next = value.replace(/(^|,\s*)(\/(?!\/)[^\s,]*)/g, (m2, sep, p) => sep + addBase(p));
    return `${pre}${q}${next}${q}`;
  });
  return rewriteCss(out);
}

function rewriteCode(text) {
  // 保守处理 JS/JSON 里明确像站点根资源的字符串，避免误改普通文案 / 正则。
  return text.replace(/(["'`])(\/(?!\/)[^"'`\\\s]*)\1/g, (m, q, p) => (assetLike.test(p) ? `${q}${addBase(p)}${q}` : m));
}

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else {
      const ext = path.extname(entry.name).toLowerCase();
      if (exts.has(ext)) await patch(full, ext);
    }
  }
}

async function patch(file, ext) {
  const before = await readFile(file, "utf8");
  let out = before;
  if (ext === ".css") out = rewriteCss(before);
  else if (ext === ".html" || ext === ".htm" || ext === ".xml") out = rewriteHtml(before);
  else out = rewriteCode(before);
  if (out !== before) await writeFile(file, out);
}

await walk(root);
console.log(`rewrote root-absolute URLs in ${root} with base ${base}`);
