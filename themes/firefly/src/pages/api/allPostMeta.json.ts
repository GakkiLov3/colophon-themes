import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { localizeEntries } from "../../_colophon/localized-content";
import { siteBuildLang } from "../../site";

export const GET: APIRoute = async () => {
	const entries = localizeEntries(await getCollection("posts"), siteBuildLang)
		.filter((entry) => !entry.data.draft)
		.map((entry) => {
			const published = entry.data.published instanceof Date ? entry.data.published : new Date(entry.data.published);
			return {
				id: entry.id,
				title: entry.data.title,
				published: Number.isNaN(published.getTime()) ? "" : published.toISOString(),
			};
		})
		.filter((entry) => entry.published)
		.sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : a.id.localeCompare(b.id)));
	return new Response(JSON.stringify(entries), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
};
