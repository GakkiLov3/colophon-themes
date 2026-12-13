import { defineCollection, z } from "astro:content"

const work = defineCollection({
  type: "content",
  schema: z.object({
    company: z.string(),
    role: z.string(),
    dateStart: z.coerce.date(),
    dateEnd: z.union([z.coerce.date(), z.string()]),
  }),
})

const posts = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    published: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    cover: z.string().default(""),
    draft: z.boolean().optional(),
  }),
})

const projects = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    published: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().default(""),
    link: z.string().optional(),
    order: z.number().default(0),
    draft: z.boolean().optional(),
    repoUrl: z.string().optional(),
  }),
})

const legal = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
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

export const collections = { work, posts, projects, legal, spec }
