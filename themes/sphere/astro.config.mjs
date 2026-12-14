import { defineConfig } from "astro/config"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import tailwind from "@astrojs/tailwind"
import solidJs from "@astrojs/solid-js"
import { rehypeImgMeta } from "./src/plugins/rehype-img-meta.mjs"

const basePath = process.env.BASE_PATH || "/"
const basePrefix = basePath.replace(/\/+$/, "")

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: basePath,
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
    rehypePlugins: [rehypeImgMeta],
  },
})
