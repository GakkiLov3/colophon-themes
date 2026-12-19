import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { isSafeAssetUrl, isSafeLink } from "./_colophon/social";

const projectMonth = z
  .string()
  .optional()
  .default("")
  .transform((value) => value.trim());

const cleanTags = z
  .array(z.string())
  .default([])
  .transform((tags) => [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))]);

const posts = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
  schema: z
    .object({
      title: z.string(),
      published: z.coerce.date(),
      updated: z.coerce.date().optional(),
      description: z.string().default(""),
      tags: cleanTags,
      cover: z.string().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
      draft: z.boolean().optional(),
      lang: z.string().optional(),
      translationOf: z.string().optional(),
    })
    .transform((data) => ({
      ...data,
      draft: data.draft === true,
      image: data.cover,
      category: null as string | null,
      pinned: false,
      author: "",
      sourceLink: "",
      licenseName: "",
      licenseUrl: "",
      comment: false,
      password: "",
      passwordHint: "",
      series: "",
      seriesOrder: undefined as number | undefined,
      prevTitle: "",
      prevSlug: "",
      nextTitle: "",
      nextSlug: "",
    })),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: z
    .object({
      title: z.string(),
      cover: z.string().default("").transform((value) => (isSafeAssetUrl(value) ? value.trim() : "")),
      link: z.string().default("").transform((value) => (isSafeLink(value) ? value.trim() : "")),
      description: z.string().default(""),
      tags: cleanTags,
      order: z.number().default(0),
      start: projectMonth,
      end: projectMonth,
      lang: z.string().optional(),
      translationOf: z.string().optional(),
    })
    .transform((data) => {
      const startDate = /^\d{4}-\d{2}$/.test(data.start)
        ? new Date(`${data.start}-01T00:00:00Z`)
        : new Date(0);
      const href = data.link;
      return {
        ...data,
        linkHref: href,
        link: href ? [{ label: "", icon: "material-symbols:open-in-new", value: href }] : [],
        draft: false,
        image: data.cover,
        published: startDate,
        status: "",
      };
    }),
});

const spec = defineCollection({
  loader: glob({ base: "./src/content/spec", pattern: "**/*.md" }),
  schema: z
    .object({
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

export const collections: Record<string, any> = { posts, projects, spec, notes };
