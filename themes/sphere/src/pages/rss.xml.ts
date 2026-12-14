import rss from "@astrojs/rss"
import { getCollection } from "astro:content"
import { SITE, siteFeatures } from "@consts"

type Context = {
  site: string
}

export async function GET(context: Context) {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "")
  const feedSite = new URL(import.meta.env.BASE_URL, context.site).href
  const posts = siteFeatures.rss ? (await getCollection("posts")).filter((item) => !item.data.draft) : []
  const projects = siteFeatures.rss ? (await getCollection("projects")).filter((item) => !item.data.draft) : []

  const items = [...posts, ...projects]

  items.sort((a, b) => (b.data.published?.getTime() ?? 0) - (a.data.published?.getTime() ?? 0))

  return rss({
    title: SITE.TITLE,
    description: SITE.DESCRIPTION,
    site: feedSite,
    items: items.map((item) => ({
      title: item.data.title,
      description: item.data.description,
      ...(item.data.published ? { pubDate: item.data.published } : {}),
      link: item.collection === "posts"
        ? `${base}/posts/${item.slug}/`
        : `${base}/projects/${item.slug}/`,
    })),
  })
}
