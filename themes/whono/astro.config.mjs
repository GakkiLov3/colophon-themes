import fs from "node:fs";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import remarkMath from "remark-math";
import remarkDirective from "remark-directive";
import remarkCallout from "./src/plugins/remark-callout.mjs";
import remarkContentDirectives from "./src/plugins/remark-content-directives.mjs";
import remarkMark from "./src/plugins/remark-mark.mjs";
import {
  colophonMarkdownLabels,
  colophonRemarkPlugin,
  colophonTaskCheckboxRehype,
  colophonTaskLabels,
} from "./src/_colophon/markdown.ts";
import { rehypeImgMeta } from "./src/_colophon/images.ts";
import { colophonKatexWoff2Plugin } from "./src/_colophon/katex.ts";

const siteJson = JSON.parse(fs.readFileSync(new URL("./src/data/site.json", import.meta.url), "utf8"));
const buildLang = process.env.SITE_LANG || siteJson.lang || "zh_CN";
const taskLabels = colophonTaskLabels(buildLang);
const labels = colophonMarkdownLabels(buildLang);
const katex = siteJson?.features?.katex !== false;

export default defineConfig({
  site: process.env.SITE_URL || "https://example.com/",
  base: process.env.BASE_PATH || "/",
  outDir: process.env.SITE_OUT_DIR || "dist",
  trailingSlash: "always",
  integrations: [sitemap({ lastmod: new Date() })],
  markdown: {
    smartypants: false,
    remarkPlugins: [remarkMath, remarkDirective, remarkCallout, remarkContentDirectives, [colophonRemarkPlugin, labels], remarkMark],
    rehypePlugins: [...(katex ? [rehypeKatex] : []), rehypeRaw, [colophonTaskCheckboxRehype, taskLabels], rehypeImgMeta],
  },
  vite: {
    plugins: [colophonKatexWoff2Plugin()],
  },
});
