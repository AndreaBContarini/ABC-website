import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const day = z.coerce.date();

/**
 * One file per article. The file name is the slug and never changes once
 * published: search engines and other people link to it.
 */
const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** What Google shows. Falls back to the title. */
        seoTitle: z.string().max(60).optional(),
        description: z.string().min(70).max(160),
        /** The answer in two or three sentences, shown on top as "In short". */
        summary: z.string(),
        date: day,
        updated: day.optional(),
        section: z.enum(['enterprise', 'research', 'automation']),
        /** Position in the Enterprise AI series, which reads from the first article to the last. */
        order: z.number().int().positive().optional(),
        tags: z.array(z.string()).min(1),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        /** Key figures in the "At a glance" box. */
        facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
        /** Repositories, papers, slides. */
        links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
        video: z.object({ id: z.string(), title: z.string() }).optional(),
        faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
        sources: z
          .array(z.object({ title: z.string(), url: z.string().url(), publisher: z.string() }))
          .default([]),
        related: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
      })
      .refine((article) => !article.cover || article.coverAlt, {
        message: 'coverAlt is required when there is a cover',
      })
      .refine((article) => article.section !== 'enterprise' || article.order, {
        message: 'order is required in the enterprise section',
      }),
});

/**
 * The Italian version of an Enterprise AI article: same file name as the
 * English one, which keeps date, order and section for both.
 */
const it = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/it' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().max(60).optional(),
    description: z.string().min(70).max(160),
    summary: z.string(),
    tags: z.array(z.string()).min(1),
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    sources: z
      .array(z.object({ title: z.string(), url: z.string().url(), publisher: z.string() }))
      .default([]),
    /** Only when the same Italian text was published elsewhere first. */
    canonical: z.string().url().optional(),
  }),
});

export const collections = { projects, it };
