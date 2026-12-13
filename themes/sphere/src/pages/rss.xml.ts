import rss from "@astrojs/rss"
import { getCollection } from "astro:content"
import { SITE } from "@consts"

type Context = {
  site: string
}

export async function GET(context: Context) {
	const posts = (await getCollection("posts")).filter((item) => !item.data.draft)
  const projects = (await getCollection("projects")).filter((item) => !item.data.draft)

  const items = [...posts, ...projects]

  items.sort((a, b) => (b.data.published?.getTime() ?? 0) - (a.data.published?.getTime() ?? 0))

  return rss({
    title: SITE.TITLE,
    description: SITE.DESCRIPTION,
    site: context.site,
    items: items.map((item) => ({
      title: item.data.title,
      description: item.data.description,
      ...(item.data.published ? { pubDate: item.data.published } : {}),
      link: item.collection === "posts"
        ? `/blog/${item.slug}/`
        : `/projects/${item.slug}/`,
    })),
  })
}
