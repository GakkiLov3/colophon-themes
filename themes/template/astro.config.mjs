import fs from "node:fs";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { colophonRemarkPlugin, colophonTaskCheckboxRehype } from "./src/_colophon/markdown.ts";
import { rehypeImgMeta } from "./src/_colophon/images.ts";

const siteJson = JSON.parse(fs.readFileSync(new URL("./src/data/site.json", import.meta.url), "utf8"));
const buildLang = process.env.SITE_LANG || siteJson.lang || "zh_CN";
const taskLabels = /^zh/i.test(buildLang) ? { done: "已完成任务", todo: "未完成任务" } : { done: "Completed task", todo: "Incomplete task" };
const katex = siteJson?.features?.katex !== false;

export default defineConfig({
  site: process.env.SITE_URL || "https://example.com/",
  base: process.env.BASE_PATH || "/",
  outDir: process.env.SITE_OUT_DIR || "dist",
  trailingSlash: "always",
  integrations: [sitemap({ lastmod: new Date() })],
  markdown: {
    smartypants: false,
    remarkPlugins: [remarkMath, colophonRemarkPlugin],
    rehypePlugins: [...(katex ? [rehypeKatex] : []), [colophonTaskCheckboxRehype, taskLabels], rehypeImgMeta],
  },
});
