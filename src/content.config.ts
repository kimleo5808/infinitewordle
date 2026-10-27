import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { fillStats } from './lib/blog-stats';

// Title, description and FAQ may quote live figures as {{key}} placeholders
// (see fillStats). Length limits apply to the text as rendered, not to the
// placeholder source — "{{answersEndingSPct}}" is 22 characters, "1.5" is 3.
const filledMax = (max: number) => (s: string) => fillStats(s).length <= max;

// Blog posts. Every field that ends up in schema.org or the <head> is required,
// so a post cannot ship without the SEO surface filled in.
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().refine(filledMax(70), 'Title is over 70 characters once filled'),
      /** Used as <title>. Falls back to title when omitted. Keep ≤60 chars. */
      metaTitle: z
        .string()
        .refine(filledMax(60), 'metaTitle is over 60 characters once filled')
        .optional(),
      description: z
        .string()
        .refine(filledMax(160), 'Description is over 160 characters once filled'),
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
