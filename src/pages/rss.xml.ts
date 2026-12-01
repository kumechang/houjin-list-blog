import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE, postPath } from '../lib/site';

export async function GET(context: APIContext) {
  const posts = (await getCollection('posts')).sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
  return rss({
    title: SITE.name,
    description: SITE.tagline,
    site: context.site!,
    trailingSlash: true,
    customData: '<language>ja</language>',
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: postPath(p.id),
      categories: [p.data.category, ...p.data.tags],
      author: SITE.author,
    })),
  });
}
