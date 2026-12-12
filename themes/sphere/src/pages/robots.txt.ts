import type { APIRoute } from "astro"
import { siteFeatures } from "@consts"

const allow = siteFeatures.robots !== false

const robotsTxt = allow
  ? `
User-agent: *
Allow: /

Sitemap: ${new URL("sitemap-index.xml", import.meta.env.SITE).href}
`.trim()
  : `
User-agent: *
Disallow: /
`.trim()

export const GET: APIRoute = () => {
  return new Response(robotsTxt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  })
}
