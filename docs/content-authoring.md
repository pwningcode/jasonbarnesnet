# Content Authoring

## How Content Collections Work

Content lives in `src/content/{collection}/` as `.mdx` files. Each collection has a typed schema defined in `src/content.config.ts` using Zod. The frontmatter in each file must match the schema — Astro validates it at build time.

**Frontmatter = Schema.** Every frontmatter field maps directly to a Zod schema property. If a required field is missing or a value doesn't match the expected type/enum, the build will fail with a clear error.

## Creating New Content

### Using the Script (Recommended)

```bash
npm run new
```

This launches an interactive CLI that:
1. Asks which collection (recipes, hiking, garden, guides)
2. Asks for a title
3. Auto-generates a slug from the title
4. Asks for collection-specific required fields
5. Creates the file from a template with `draft: true`

### Manually

1. Create a new `.mdx` file in the appropriate `src/content/{collection}/` directory
2. Add valid frontmatter matching the schema (see [Collections Reference](./collections-reference.md))
3. Write your content in MDX below the frontmatter

## File Naming

The filename becomes the URL slug. Use lowercase with hyphens:
- `my-awesome-recipe.mdx` → `/recipes/my-awesome-recipe/`

## MDX Basics

MDX files support everything Markdown does, plus:
- **Import and use components** — Svelte or Astro components can be embedded
- **JSX expressions** — use `{expressions}` in your content
- **Standard Markdown** — headings, links, images, lists, code blocks, tables

### Code Blocks

Use triple backticks with a language identifier for syntax highlighting (powered by Shiki):

````
```bash
echo "Hello, World!"
```
````

### Embedding Components

Import components at the top of your MDX file (after the frontmatter):

```mdx
import TrailMap from '../../components/TrailMap.svelte';

<TrailMap gpxFile="/gpx/my-track.gpx" client:visible />
```

The `client:visible` directive ensures the component only loads when scrolled into view.

## Images

Place images in `src/content/{collection}/` alongside your MDX file, or in `public/` for static assets.

For optimized images, use Astro's built-in image handling:

```mdx
![Alt text](./my-image.jpg)
```

## Attachments & Downloads

Place downloadable files in `public/attachments/`. Link to them in your content:

```md
[Download the config file](/attachments/my-config.json)
```

## Draft Mode

Set `draft: true` in frontmatter to hide a post from production builds. Drafts are visible during development (`npm run dev`) but excluded from `npm run build`.

```yaml
---
title: "Work in Progress"
draft: true
---
```

## Tags

Tags are an array of strings in frontmatter. They create cross-collection connections:

```yaml
tags: ["tomatoes", "summer", "beginner"]
```

Tags generate pages at `/tags/{tag}/` showing all content with that tag across all collections.
