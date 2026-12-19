// 把构建产物里的根绝对路径（/blog、/ui.svg …）加上 BASE_PATH。
// 只有 .site.json 声明 "rewriteBase": true 的主题才需要它——
// 这些主题默认假定站点挂在域名根路径，迁到项目站（/<repo>/）会全部 404。
//
// 注意：Astro 自己会为 /_astro/ 这类产物加 base，所以这一步必须是幂等的——
// 已经带 base 的路径不能再加一次，否则就会出现 /repo/repo/... 的双前缀。
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const base = (process.env.BASE_PATH || "/").replace(/\/+$/, "");
if (!base) process.exit(0);

const prefix = base + "/";
const addBase = (p) => (p === base || p.startsWith(prefix) ? p : base + p);

const root = path.resolve("dist");
const exts = new Set([".html", ".css"]);

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (exts.has(path.extname(entry.name))) await patch(full);
  }
}

async function patch(file) {
  const before = await readFile(file, "utf8");
  let out = before;

  // href="/x" src="/x" action="/x"（跳过 // 协议的绝对 URL）
  out = out.replace(/(href|src|action)="(\/(?!\/)[^"]*)"/g, (m, attr, p) => `${attr}="${addBase(p)}"`);

  // srcset="a 1x, /b 2x"
  out = out.replace(/(srcset|imagesrcset)="([^"]*)"/g, (_, attr, value) => {
    const next = value.replace(/(^|,\s*)(\/(?!\/)[^\s,]*)/g, (m2, sep, p) => sep + addBase(p));
    return `${attr}="${next}"`;
  });

  // CSS url(/x)
  out = out.replace(/url\(\s*(\/(?!\/)[^)]*?)\s*\)/g, (m, p) => `url(${addBase(p)})`);

  if (out !== before) await writeFile(file, out);
}

await walk(root);
console.log(`rewrote root-absolute URLs with base ${base}`);
