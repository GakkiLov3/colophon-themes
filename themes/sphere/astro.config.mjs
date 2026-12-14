import { defineConfig } from "astro/config"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import tailwind from "@astrojs/tailwind"
import solidJs from "@astrojs/solid-js"
import { rehypeImgMeta } from "./src/plugins/rehype-img-meta.mjs"

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: process.env.BASE_PATH || "/",
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !/\/(blog|work)(\/|$)/.test(new URL(page).pathname),
    }),
    solidJs(),
    tailwind({ applyBaseStyles: false }),
  ],
  markdown: {
    rehypePlugins: [rehypeImgMeta],
  },
})
