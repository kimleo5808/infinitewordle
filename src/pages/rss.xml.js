import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { fillStats } from '../lib/blog-stats';

export async function GET(context) {
  const posts = (await getCollection('blog'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());

  return rss({
    title: 'Infinite Wordle Blog',
    description:
      'Original Wordle analysis built on a daily archive of every past answer — starting words, repeats, rare letters, and difficulty.',
    site: context.site,
    items: posts.map((p) => ({
      title: fillStats(p.data.title),
      description: fillStats(p.data.description),
      pubDate: p.data.publishDate,
      link: `/blog/${p.id}/`,
    })),
    customData: '<language>en-us</language>',
  });
}
