import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";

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
    cover: z.string().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
    link: z.string().default("").transform((value) => (isSafeLink(value) ? value.trim() : "")),
    description: z.string().default(""),
    tags: z
      .array(z.string())
      .default([])
      .transform((tags) => [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))]),
    order: z.number().default(0),
    start: projectMonth,
    end: projectMonth,
    lang: z.string().optional(),
    translationOf: z.string().optional(),
  }),
});

const spec = defineCollection({
  loader: glob({ base: "./src/content/spec", pattern: "**/*.md" }),
  schema: z.object({
    lang: z.string().optional(),
    translationOf: z.string().optional(),
  }).passthrough(),
});

/** 小笺：date（YYYY-MM-DD，接受字符串或 YAML Date）；没有标题、摘要、封面、标签 */
const notes = defineCollection({
  loader: glob({ base: "./src/content/notes", pattern: "**/*.md" }),
  schema: z.object({
    date: z
      .union([z.string(), z.date()])
      .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value.trim())),
  }),
});

export const collections = { posts, projects, spec, notes };
