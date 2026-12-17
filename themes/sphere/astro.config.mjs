import fs from "node:fs"
import { defineConfig } from "astro/config"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import tailwind from "@astrojs/tailwind"
import solidJs from "@astrojs/solid-js"
import rehypeKatex from "rehype-katex"
import remarkMath from "remark-math"
import { rehypeImgMeta } from "./src/_colophon/images.ts"
import { colophonKatexWoff2Plugin } from "./src/_colophon/katex.ts"
import {
  colophonRemarkPlugin,
  colophonTaskCheckboxRehype,
  colophonTaskLabels,
  colophonVideoTitle,
} from "./src/_colophon/markdown.ts"

const basePath = process.env.BASE_PATH || "/"
const basePrefix = basePath.replace(/\/+$/, "")
const siteJson = JSON.parse(fs.readFileSync(new URL("./src/data/site.json", import.meta.url), "utf8"))
const buildLang = process.env.SITE_LANG || siteJson.lang || "zh_CN"
const taskLabels = colophonTaskLabels(buildLang)
const videoTitle = colophonVideoTitle(buildLang)
const katex = siteJson?.features?.katex !== false

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: basePath,
  outDir: process.env.SITE_OUT_DIR || "dist",
  integrations: [
    mdx(),
    sitemap({
      lastmod: new Date(),
      filter: (page) => {
        const pathname = new URL(page).pathname
        const rel =
          basePrefix && (pathname === basePrefix || pathname.startsWith(`${basePrefix}/`))
            ? pathname.slice(basePrefix.length) || "/"
            : pathname
        return !/^\/(blog|work)(\/|$)/.test(rel)
      },
    }),
    solidJs(),
    tailwind({ applyBaseStyles: false }),
  ],
  markdown: {
    smartypants: false,
    remarkPlugins: [remarkMath, [colophonRemarkPlugin, { videoTitle }]],
    rehypePlugins: [...(katex ? [rehypeKatex] : []), [colophonTaskCheckboxRehype, taskLabels], rehypeImgMeta],
  },
  vite: {
    plugins: [colophonKatexWoff2Plugin()],
  },
})
