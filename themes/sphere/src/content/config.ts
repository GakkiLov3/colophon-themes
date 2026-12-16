import { defineCollection, z } from "astro:content"

const cleanTags = (tags: string[]) => [...new Set(tags.map((item) => item.trim()).filter(Boolean))]

const posts = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    published: z.coerce.date(),
    tags: z.array(z.string()).default([]).transform(cleanTags),
    cover: z.string().default(""),
    draft: z.boolean().optional(),
  }),
})

const projectMonth = z
  .string()
  .optional()
  .default("")
  .transform((value) => value.trim())

const projects = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    published: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]).transform(cleanTags),
    cover: z.string().default(""),
    link: z.string().optional(),
    order: z.number().default(0),
    start: projectMonth,
    end: projectMonth,
    draft: z.boolean().optional(),
    repoUrl: z.string().optional(),
  }),
})

const spec = defineCollection({
  type: "content",
  schema: z
    .object({
      title: z.string().optional(),
    })
    .passthrough(),
})

/** 小笺：扁平 *.md，frontmatter 为 date（YYYY-MM-DD，字符串或 YAML Date）与 tags */
const notes = defineCollection({
  type: "content",
  schema: z.object({
    date: z
      .union([z.string(), z.date()])
      .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value.trim())),
    tags: z.array(z.string()).default([]).transform(cleanTags),
  }),
})

export const collections = { posts, projects, spec, notes }
