import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../consts';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const [recipes, hiking, garden, guides, music] = await Promise.all([
    getCollection('recipes', ({ data }) => data.draft !== true),
    getCollection('hiking', ({ data }) => data.draft !== true),
    getCollection('garden', ({ data }) => data.draft !== true),
    getCollection('guides', ({ data }) => data.draft !== true),
    getCollection('music', ({ data }) => data.draft !== true),
  ]);

  const allEntries = [
    ...recipes.map((e) => ({ ...e, _collection: 'recipes' })),
    ...hiking.map((e) => ({ ...e, _collection: 'hiking' })),
    ...garden.map((e) => ({ ...e, _collection: 'garden' })),
    ...guides.map((e) => ({ ...e, _collection: 'guides' })),
    ...music.map((e) => ({ ...e, _collection: 'music' })),
  ].sort((a, b) => b.data.publishedDate.valueOf() - a.data.publishedDate.valueOf());

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site!,
    items: allEntries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.publishedDate,
      link: `/${entry._collection}/${entry.id}/`,
      categories: entry.data.tags,
    })),
    customData: `<language>${SITE.language}</language>`,
  });
}
