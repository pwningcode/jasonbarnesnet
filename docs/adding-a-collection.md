# Adding a New Collection

Step-by-step guide for adding a brand new content collection.

## Steps

### 1. Add Schema to `src/content.config.ts`

Define a new collection with a Zod schema and glob loader:

```typescript
const newcollection = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/newcollection' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      category: z.enum(['cat1', 'cat2', 'cat3']),
      publishedDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
    }),
});
```

Add it to the `collections` export:

```typescript
export const collections = { recipes, hiking, garden, guides, newcollection };
```

### 2. Create Content Directory

```bash
mkdir src/content/newcollection
```

### 3. Create Template

Create `scripts/templates/newcollection.mdx.tpl` with `{{placeholder}}` tokens:

```mdx
---
title: "{{title}}"
description: ""
tags: [{{tags}}]
category: "{{category}}"
publishedDate: {{publishedDate}}
draft: true
---

## Overview

<!-- Your boilerplate content here -->
```

### 4. Register in `scripts/new-content.mjs`

Add the collection to the `collections` object:

```javascript
const collections = {
  // ... existing collections
  newcollection: {
    categories: ['cat1', 'cat2', 'cat3'],
    template: 'newcollection.mdx.tpl',
  },
};
```

### 5. Create Listing Page

Create `src/pages/newcollection/index.astro`:

```astro
---
import { getCollection } from 'astro:content';
import ListingLayout from '../../layouts/ListingLayout.astro';
import ContentCard from '../../components/ContentCard.astro';

const base = import.meta.env.BASE_URL;

const allEntries = await getCollection('newcollection', ({ data }) => {
  return import.meta.env.PROD ? data.draft !== true : true;
});

const sorted = allEntries.sort(
  (a, b) => b.data.publishedDate.valueOf() - a.data.publishedDate.valueOf()
);

const categories = ['cat1', 'cat2', 'cat3'];
---

<ListingLayout
  title="New Collection"
  description="Description of the collection."
  categories={categories}
  baseUrl={`${base}newcollection/`}
  breadcrumbs={[{ label: 'New Collection' }]}
>
  {sorted.map((entry) => (
    <ContentCard
      title={entry.data.title}
      description={entry.data.description}
      date={entry.data.publishedDate}
      tags={entry.data.tags}
      category={entry.data.category}
      href={`${base}newcollection/${entry.id}/`}
    />
  ))}
</ListingLayout>
```

### 6. Create Detail Page

Create `src/pages/newcollection/[...slug].astro`:

```astro
---
import { getCollection, render } from 'astro:content';
import ArticleLayout from '../../layouts/ArticleLayout.astro';

export async function getStaticPaths() {
  const entries = await getCollection('newcollection', ({ data }) => {
    return import.meta.env.PROD ? data.draft !== true : true;
  });

  const sorted = entries.sort(
    (a, b) => b.data.publishedDate.valueOf() - a.data.publishedDate.valueOf()
  );

  return sorted.map((entry, index) => ({
    params: { slug: entry.id },
    props: {
      entry,
      prev: index < sorted.length - 1
        ? { id: sorted[index + 1].id, title: sorted[index + 1].data.title }
        : null,
      next: index > 0
        ? { id: sorted[index - 1].id, title: sorted[index - 1].data.title }
        : null,
    },
  }));
}

const base = import.meta.env.BASE_URL;
const { entry, prev, next } = Astro.props;
const { Content, headings } = await render(entry);
---

<ArticleLayout
  title={entry.data.title}
  description={entry.data.description}
  publishedDate={entry.data.publishedDate}
  updatedDate={entry.data.updatedDate}
  category={entry.data.category}
  tags={entry.data.tags}
  headings={headings}
  breadcrumbs={[
    { label: 'New Collection', href: `${base}newcollection/` },
    { label: entry.data.title },
  ]}
  prev={prev}
  next={next}
  collectionBase="newcollection"
>
  <Content />
</ArticleLayout>
```

### 7. Add to Navigation

In `src/layouts/BaseLayout.astro`, add to the `navLinks` array:

```javascript
const navLinks = [
  // ... existing links
  { label: 'New Collection', href: `${base}newcollection/` },
];
```

### 8. Update Related Files

- Add the collection to `src/pages/index.astro` (home page collection cards and recent posts)
- Add the collection to `src/pages/tags/index.astro` and `src/pages/tags/[tag].astro` (tag aggregation)
- Update this documentation
