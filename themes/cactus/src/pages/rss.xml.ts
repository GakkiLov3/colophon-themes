import rss from "@astrojs/rss";
import { getAllPosts } from "@/data/post";
import { siteConfig, siteFeatures } from "@/site.config";
import { collectionDateSort } from "@/utils/date";

export const GET = async () => {
	const posts = siteFeatures.rss ? (await getAllPosts()).sort(collectionDateSort) : [];
	const base = import.meta.env.BASE_URL.replace(/\/+$/, "");

	return rss({
		title: siteConfig.title,
		description: siteConfig.description || siteConfig.title,
		site: import.meta.env.SITE,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.published,
			link: `${base}/posts/${post.id}/`,
		})),
	});
};
