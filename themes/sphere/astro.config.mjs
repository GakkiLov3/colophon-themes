import fs from "node:fs"
import { defineConfig } from "astro/config"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import tailwind from "@astrojs/tailwind"
import solidJs from "@astrojs/solid-js"
import rehypeKatex from "rehype-katex"
import remarkMath from "remark-math"
import { rehypeImgMeta } from "./src/_colophon/images.ts"
import { colophonRemarkPlugin } from "./src/_colophon/markdown.ts"

const basePath = process.env.BASE_PATH || "/"
const basePrefix = basePath.replace(/\/+$/, "")
const siteJson = JSON.parse(fs.readFileSync(new URL("./src/data/site.json", import.meta.url), "utf8"))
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
    remarkPlugins: [remarkMath, colophonRemarkPlugin],
    rehypePlugins: [...(katex ? [rehypeKatex] : []), rehypeImgMeta],
  },
})
