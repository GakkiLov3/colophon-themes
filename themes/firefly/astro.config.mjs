import fs from "node:fs";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import icon from "astro-icon";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive";
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";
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
const siteUrl = process.env.SITE_URL || "https://example.com/";
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  site: siteUrl,
  base,
  outDir: process.env.SITE_OUT_DIR || "dist",
  trailingSlash: "always",
  integrations: [
    svelte(),
    icon({
      include: {
        "material-symbols": ["*"],
        "fa7-brands": ["*"],
        "fa7-regular": ["*"],
        "fa7-solid": ["*"],
        mdi: ["*"],
        mingcute: ["*"],
      },
    }),
    sitemap({ lastmod: new Date() }),
  ],
  markdown: {
    smartypants: false,
    remarkPlugins: [
      remarkMath,
      remarkReadingTime,
      remarkDirective,
      remarkSectionize,
      [colophonRemarkPlugin, labels],
    ],
    rehypePlugins: [
      ...(katex ? [rehypeKatex] : []),
      [colophonTaskCheckboxRehype, taskLabels],
      rehypeSlug,
      rehypeImgMeta,
    ],
  },
  vite: {
    plugins: [tailwindcss(), colophonKatexWoff2Plugin()],
  },
});
