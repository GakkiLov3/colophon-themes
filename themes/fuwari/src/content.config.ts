import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";

/**
 * 内容约定（Colophon 全系统唯一不可变契约）：
 *   posts     title, published, description, tags, cover
 *   projects  title, cover, link, description, order
 *   正文一律 Markdown，frontmatter 字段名不能改。
 */

const postsCollection = defineCollection({
	loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string(),
		published: z.coerce.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		cover: z.string().optional().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
		tags: z
			.array(z.string())
			.optional()
			.default([])
			.transform((tags) => [...new Set(tags.map((item) => item.trim()).filter(Boolean))]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),
		translationOf: z.string().optional().default(""),

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});

const projectMonth = z
	.string()
	.optional()
	.default("")
	.transform((value) => value.trim());

const projectsCollection = defineCollection({
	loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string(),
		cover: z.string().optional().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
		link: z.string().optional().default("").transform((value) => (isSafeLink(value) ? value.trim() : "")),
		description: z.string().optional().default(""),
		tags: z
			.array(z.string())
			.optional()
			.default([])
			.transform((tags) => [...new Set(tags.map((item) => item.trim()).filter(Boolean))]),
		order: z.number().optional().default(0),
		start: projectMonth,
		end: projectMonth,
		lang: z.string().optional().default(""),
		translationOf: z.string().optional().default(""),
	}),
});

const specCollection = defineCollection({
	loader: glob({ base: "./src/content/spec", pattern: "**/*.md" }),
	schema: z.object({
		lang: z.string().optional().default(""),
		translationOf: z.string().optional().default(""),
	}),
});

/** 小笺：只允许扁平 *.md，frontmatter 只有 date（YYYY-MM-DD，支持字符串或 YAML Date），没有 tags */
const notesCollection = defineCollection({
	loader: glob({ base: "./src/content/notes", pattern: "*.md" }),
	schema: z.object({
		date: z
			.union([z.string(), z.date()])
			.transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value.trim())),
	}),
});

export const collections: Record<string, any> = {
	posts: postsCollection,
	projects: projectsCollection,
	spec: specCollection,
	notes: notesCollection,
};
