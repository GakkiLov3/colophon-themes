import { type CollectionEntry, getCollection } from "astro:content";
import { localizeEntries } from "../_colophon/localized-content";
import { siteBuildLang } from "../site.config";

/** filter out draft posts based on the environment */
export async function getAllPosts(): Promise<CollectionEntry<"post">[]> {
	const entries = await getCollection("post", ({ data }) => {
		return import.meta.env.PROD ? !data.draft : true;
	});
	return localizeEntries(entries, siteBuildLang);
}

/** Get tag metadata by tag name */
export async function getTagMeta(tag: string): Promise<CollectionEntry<"tag"> | undefined> {
	const tagEntries = await getCollection("tag", (entry) => {
		return entry.id === tag;
	});
	return tagEntries[0];
}

/** groups posts by year (based on option siteConfig.sortPostsByUpdatedDate), using the year as the key
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 */
export function groupPostsByYear(posts: CollectionEntry<"post">[]) {
	return Object.groupBy(posts, (post) => post.data.published.getFullYear().toString());
}

/** returns all tags created from posts (inc duplicate tags)
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 *  */
export function getAllTags(posts: CollectionEntry<"post">[]) {
	return posts.flatMap((post) => [...post.data.tags]);
}

/** 把任意标签（含 /、#、?、空格）规范成安全的单段 URL slug */
export function tagToSlug(tag: string): string {
	const cleaned = tag
		.trim()
		.toLowerCase()
		.replace(/#/g, "-sharp-")
		.replace(/\+/g, "-plus-")
		.replace(/[/\\?%\s]+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "");
	return !cleaned || cleaned === "." || cleaned === ".." ? "tag" : cleaned;
}

export function tagHref(tag: string): string {
	return `/tags/${encodeURIComponent(tagToSlug(tag))}/`;
}

/** returns all unique tags created from posts
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 *  */
export function getUniqueTags(posts: CollectionEntry<"post">[]) {
	return [...tagBuckets(posts).values()].map((bucket) => bucket.label);
}

function tagBuckets(posts: CollectionEntry<"post">[]) {
	const buckets = new Map<string, { label: string; count: number }>();
	for (const post of posts) {
		const seen = new Set<string>();
		for (const rawTag of post.data.tags ?? []) {
			const label = rawTag.trim();
			if (!label) continue;
			const slug = tagToSlug(label);
			const bucket = buckets.get(slug) ?? { label, count: 0 };
			if (!seen.has(slug)) {
				seen.add(slug);
				bucket.count += 1;
			}
			buckets.set(slug, bucket);
		}
	}
	return buckets;
}

/** returns a count of each unique tag - [[tagName, count], ...]
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 *  */
export function getUniqueTagsWithCount(posts: CollectionEntry<"post">[]): [string, number][] {
	return [...tagBuckets(posts).values()]
		.map((bucket) => [bucket.label, bucket.count] as [string, number])
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
