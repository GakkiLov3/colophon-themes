import type { CollectionEntry } from "astro:content";
import { siteConfig } from "@/site.config";

export function getFormattedDate(
	date: Date | undefined,
	options?: Intl.DateTimeFormatOptions,
): string {
	if (date === undefined) {
		return "Invalid Date";
	}

	return new Intl.DateTimeFormat(siteConfig.lang.replace("_", "-"), {
		...(siteConfig.date.options as Intl.DateTimeFormatOptions),
		...options,
	}).format(date);
}

export function collectionDateSort(
	a: CollectionEntry<"post">,
	b: CollectionEntry<"post">,
) {
	// Colophon 契约里的字段是 published；publishDate 是上游主题的旧名字
	return b.data.published.getTime() - a.data.published.getTime();
}
