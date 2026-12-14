import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    published: z.coerce.date(),
    description: z.string().default(""),
    tags: z
      .array(z.string())
      .default([])
      .transform((tags) => [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))]),
    cover: z.string().default(""),
    draft: z.boolean().optional(),
  }),
});

const projectMonth = z
  .string()
  .optional()
  .default("")
  .transform((value) => value.trim());

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    cover: z.string().default(""),
    link: z.string().default(""),
    description: z.string().default(""),
    order: z.number().default(0),
    start: projectMonth,
    end: projectMonth,
  }),
});

const spec = defineCollection({
  loader: glob({ base: "./src/content/spec", pattern: "**/*.md" }),
  schema: z.object({}).passthrough(),
});

export const collections = { posts, projects, spec };
