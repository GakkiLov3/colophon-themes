import rss from "@astrojs/rss";
import { siteBuildLang } from "../site";
import { localizeEntries } from "../_colophon/localized-content";
import { getCollection } from "astro:content";
import { siteDescription, siteRss, siteTitle } from "../site";

export async function GET(context: { site: string }) {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  const feedSite = new URL(import.meta.env.BASE_URL, context.site).href;
  const posts = siteRss ? localizeEntries(await getCollection("posts"), siteBuildLang) : [];
  const sorted = posts
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
  return rss({
    title: siteTitle,
    description: siteDescription || siteTitle,
    site: feedSite,
    items: sorted.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.published,
      link: `${base}/posts/${post.id}/`,
    })),
  });
}
