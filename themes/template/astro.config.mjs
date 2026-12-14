import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { colophonRemarkPlugin } from "./src/_colophon/markdown.ts";
import { rehypeImgMeta } from "./src/_colophon/images.ts";

export default defineConfig({
  site: process.env.SITE_URL || "https://example.com/",
  base: process.env.BASE_PATH || "/",
  outDir: process.env.SITE_OUT_DIR || "dist",
  trailingSlash: "always",
  integrations: [sitemap({ lastmod: new Date() })],
  markdown: {
    smartypants: false,
    remarkPlugins: [colophonRemarkPlugin],
    rehypePlugins: [rehypeImgMeta],
  },
});
