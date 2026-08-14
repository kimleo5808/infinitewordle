import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Blog posts. Every field that ends up in schema.org or the <head> is required,
// so a post cannot ship without the SEO surface filled in.
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(70),
      /** Used as <title>. Falls back to title when omitted. Keep ≤60 chars. */
      metaTitle: z.string().max(60).optional(),
      description: z.string().max(160),
      /** The one keyword this post is built to rank for. */
      keyword: z.string(),
      /** Supporting long-tails, for the keywords meta and internal audits. */
      secondaryKeywords: z.array(z.string()).default([]),
      publishDate: z.coerce.date(),
      /** Bump whenever the substance changes — rendered on the page and in schema. */
      updatedDate: z.coerce.date().optional(),
      author: z.string().default('Infinite Wordle'),
      /** Cover art. SVG under /public/blog/. */
      cover: z.string(),
      coverAlt: z.string(),
      /** One-line note on where the numbers come from. Shown under the byline. */
      dataNote: z.string().optional(),
      /** Pulled into the FAQPage schema. */
      faqs: z
        .array(z.object({ q: z.string(), a: z.string() }))
        .default([]),
      /** Card shown at the top of the post, keeping the site's tool-first habit. */
      toolCard: z
        .object({ href: z.string(), title: z.string(), body: z.string(), cta: z.string() })
        .optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
