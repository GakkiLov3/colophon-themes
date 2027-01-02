import { type CollectionEntry, getCollection } from "astro:content";
import { normalizeNotes } from "../_colophon/notes";
import { localizeEntries } from "../_colophon/localized-content";
import { siteConfig } from "../config";
import { tagToSlug } from "./url-utils";

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts() {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const localized = localizeEntries(allBlogPosts, siteConfig.lang);
	const sorted = localized.sort((a, b) => {
		const dateA = new Date(a.data.published);
		const dateB = new Date(b.data.published);
		return dateA > dateB ? -1 : 1;
	});
	return sorted;
}

export async function getSortedPosts(): Promise<CollectionEntry<"posts">[]> {
	const sorted = await getRawSortedPosts();

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].id;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].id;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	return sorted;
}
export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
};
export async function getSortedPostsList(): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts();

	// delete post.body
	const sortedPostsList = sortedFullPosts.map((post) => ({
		slug: post.id,
		data: post.data,
	}));

	return sortedPostsList;
}
export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = localizeEntries(
		await getCollection<"posts">("posts", ({ data }) => {
			return import.meta.env.PROD ? data.draft !== true : true;
		}),
		siteConfig.lang,
	);

	const buckets = new Map<string, { name: string; count: number }>();
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		const seen = new Set<string>();
		(post.data.tags ?? []).forEach((rawTag: string) => {
			const tag = rawTag.trim();
			if (!tag) return;
			const slug = tagToSlug(tag);
			const bucket = buckets.get(slug) ?? { name: tag, count: 0 };
			if (!seen.has(slug)) {
				seen.add(slug);
				bucket.count++;
			}
			buckets.set(slug, bucket);
		});
	});

	return [...buckets.values()].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}

export async function getContentCounts(): Promise<{ posts: number; projects: number; notes: number }> {
	const posts = localizeEntries(
		await getCollection("posts", ({ data }) => {
			return import.meta.env.PROD ? data.draft !== true : true;
		}),
		siteConfig.lang,
	);
	const projects = localizeEntries(await getCollection("projects"), siteConfig.lang);
	const notes = normalizeNotes(await getCollection("notes"));
	return { posts: posts.length, projects: projects.length, notes: notes.length };
}

