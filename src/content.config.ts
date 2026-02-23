import { z, defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

const recipes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/recipes' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      category: z.enum(['food', 'soap-detergent', 'household', 'preservation']),
      tags: z.array(z.string()),
      series: z.string().optional(),
      subcategory: z.string().optional(),
      prepTime: z.string().optional(),
      mixTime: z.string().optional(),
      cookTime: z.string().optional(),
      cureTime: z.string().optional(),
      yield: z.string().optional(),
      storage: z
        .object({
          duration: z.string(),
          method: z.string(),
          notes: z.string().optional(),
        })
        .optional(),
      ingredients: z
        .array(
          z.object({
            item: z.string(),
            amount: z.string(),
            notes: z.string().optional(),
          })
        )
        .optional(),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
    }),
});

const series = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/series' }),
  schema: () =>
    z.object({
      title: z.string(),
      description: z.string(),
      collection: z.string(),
      subcategories: z.array(
        z.object({
          key: z.string(),
          label: z.string(),
        })
      ),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
    }),
});

const hiking = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/hiking' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      location: z.string(),
      trailhead: z.string().optional(),
      distance: z.string().optional(),
      elevationGain: z.string().optional(),
      difficulty: z.enum(['easy', 'moderate', 'hard', 'strenuous']).optional(),
      gpxFile: z.string().optional(),
      tripDate: z.coerce.date().optional(),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
    }),
});

const garden = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/garden' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      plantName: z.string().optional(),
      zone: z.string().optional(),
      season: z
        .enum(['spring', 'summer', 'fall', 'winter', 'year-round'])
        .optional(),
      category: z.enum([
        'vegetables',
        'herbs',
        'fruit',
        'flowers',
        'trees',
        'soil',
        'planning',
        'techniques',
      ]),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
    }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/guides' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      category: z.enum([
        'tech',
        'finance',
        'self-sufficiency',
        'offline',
        'communication',
        'preparedness',
        'content-creation',
        'fitness',
        'other',
      ]),
      difficulty: z
        .enum(['beginner', 'intermediate', 'advanced'])
        .optional(),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
    }),
});

const music = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/music' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      category: z.enum(['technique', 'reference', 'performance', 'gear']),
      instrument: z.string().optional(),
      difficulty: z
        .enum(['beginner', 'intermediate', 'advanced'])
        .optional(),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
    }),
});

export const collections = { recipes, hiking, garden, guides, music, series };
