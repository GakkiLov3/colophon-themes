import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";

const cleanTags = (tags: string[]) => [...new Set(tags.map((item) => item.trim()).filter(Boolean))];

const posts = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    published: z.coerce.date(),
    tags: z.array(z.string()).default([]).transform(cleanTags),
    cover: z.string().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
    draft: z.boolean().optional(),
    lang: z.string().optional(),
    translationOf: z.string().optional(),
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
    description: z.string().default(""),
    published: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]).transform(cleanTags),
    cover: z.string().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
    link: z.string().optional().transform((value) => (value && isSafeLink(value) ? value.trim() : undefined)),
    order: z.number().default(0),
    start: projectMonth,
    end: projectMonth,
    draft: z.boolean().optional(),
    repoUrl: z.string().optional(),
    lang: z.string().optional(),
    translationOf: z.string().optional(),
  }),
});

const spec = defineCollection({
  loader: glob({ base: "./src/content/spec", pattern: "**/*.md" }),
  schema: z
    .object({
      title: z.string().optional(),
      lang: z.string().optional(),
      translationOf: z.string().optional(),
    })
    .passthrough(),
});

const notes = defineCollection({
  loader: glob({ base: "./src/content/notes", pattern: "**/*.md" }),
  schema: z.object({
    date: z
      .union([z.string(), z.date()])
      .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value.trim())),
  }),
});

export const collections = { posts, projects, spec, notes };
