import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

function removeDupsAndLowerCase(array: string[]) {
	return [...new Set(array.map((str) => str.trim().toLowerCase()).filter(Boolean))];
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
		cover: z.string().optional().default(""),
		draft: z.boolean().default(false),
		ogImage: z.string().optional(),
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
		cover: z.string().optional().default(""),
		link: z.string().optional().default(""),
		description: z.string().optional().default(""),
		order: z.number().default(0),
		start: projectMonth,
		end: projectMonth,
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
	}),
});

export const collections = { post, projects, tag, spec };
