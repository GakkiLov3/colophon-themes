import { defineCollection, z } from "astro:content";

/**
 * 内容约定（Colophon 全系统唯一不可变契约）：
 *   posts     title, published, description, tags, cover
 *   projects  title, cover, link, description, order
 *   正文一律 Markdown，frontmatter 字段名不能改。
 */

const postsCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		published: z.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		cover: z.string().optional().default(""),
		tags: z
			.array(z.string())
			.optional()
			.default([])
			.transform((tags) => [...new Set(tags.map((item) => item.trim()).filter(Boolean))]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),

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
	schema: z.object({
		title: z.string(),
		cover: z.string().optional().default(""),
		link: z.string().optional().default(""),
		description: z.string().optional().default(""),
		order: z.number().optional().default(0),
		start: projectMonth,
		end: projectMonth,
	}),
});

const specCollection = defineCollection({
	schema: z.object({}),
});

export const collections = {
	posts: postsCollection,
	projects: projectsCollection,
	spec: specCollection,
};
