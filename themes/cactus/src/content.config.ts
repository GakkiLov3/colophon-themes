import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";

function removeDupsAndLowerCase(array: string[]) {
	// URLs still lowercase via tagToSlug(); display labels keep the first authored casing.
	const seen = new Set<string>();
	const out: string[] = [];
	for (const value of array) {
		const trimmed = value.trim();
		const key = trimmed.toLowerCase();
		if (!key || seen.has(key)) continue;
		seen.add(key);
		out.push(trimmed);
	}
	return out;
}

const titleSchema = z.string();

const baseSchema = z.object({
	title: titleSchema,
});

/** Colophon 契约：title, published, description, tags, cover */
const post = defineCollection({
	loader: glob({ base: "./src/content/posts", pattern: "**/*.{md,mdx}" }),
	schema: baseSchema.extend({
		description: z.string().default(""),
		cover: z
			.string()
			.optional()
			.default("")
			.transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
		draft: z.boolean().default(false),
		ogImage: z
			.string()
			.optional()
			.transform((value) => (value && isSafeAssetUrl(value) ? value.trim() : undefined)),
		tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
		published: z
			.string()
			.or(z.date())
			.transform((val) => new Date(val)),
		updatedDate: z
			.string()
			.optional()
			.transform((str) => (str ? new Date(str) : undefined)),
		pinned: z.boolean().default(false),
		lang: z.string().optional(),
		translationOf: z.string().optional(),
	}),
});

/** Colophon 契约：title, cover, link, description, order */
const projectMonth = z
	.string()
	.optional()
	.default("")
	.transform((value) => value.trim());

const projects = defineCollection({
	loader: glob({ base: "./src/content/projects", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		title: titleSchema,
		cover: z
			.string()
			.optional()
			.default("")
			.transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
		link: z
			.string()
			.optional()
			.default("")
			.transform((value) => (isSafeLink(value) ? value.trim() : "")),
		description: z.string().optional().default(""),
		tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
		order: z.number().default(0),
		start: projectMonth,
		end: projectMonth,
		lang: z.string().optional(),
		translationOf: z.string().optional(),
	}),
});

const tag = defineCollection({
	loader: glob({ base: "./content/tags", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		title: titleSchema.optional(),
		description: z.string().optional(),
	}),
});

const spec = defineCollection({
	loader: glob({ base: "./src/content/spec", pattern: "**/*.{md,mdx}" }),
	schema: z.looseObject({
		title: titleSchema.optional(),
		lang: z.string().optional(),
		translationOf: z.string().optional(),
	}),
});

/** 小笺：扁平 *.md，frontmatter 只有 date（YYYY-MM-DD，字符串或 YAML Date），没有 tags */
const notes = defineCollection({
	loader: glob({ base: "./src/content/notes", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		date: z
			.union([z.string(), z.date()])
			.transform((value) =>
				value instanceof Date ? value.toISOString().slice(0, 10) : value.trim(),
			),
	}),
});

export const collections = { post, projects, tag, spec, notes };
