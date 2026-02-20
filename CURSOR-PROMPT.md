# Astro Personal Knowledge Base — Cursor Build Prompt

Build an Astro personal knowledge base site for GitHub Pages deployment.

---

## Overview

Create a personal knowledge base / blog site using Astro, designed to be hosted on GitHub Pages. The site is a public brain dump covering diverse topics: recipes, hiking/backpacking, gardening, tech how-tos, and general guides. It should support rich content with interactive widgets (maps, code blocks, embeds) while staying mostly static.

---

## Tech Stack

- **Framework:** Astro with MDX
- **Styling:** Tailwind CSS v4
- **Interactive islands:** Svelte 5 (for maps, search, filters)
- **Search:** Pagefind (static post-build search index)
- **Maps:** Leaflet.js with OpenStreetMap tiles (loaded as Svelte island)
- **Syntax highlighting:** Shiki (Astro built-in)
- **Deployment:** GitHub Pages via GitHub Actions
- **Scripting:** Node.js scripts for content management (no external CLIs)

---

## Content Collections

Define typed content collections in `src/content/config.ts` using Astro's content layer. The schemas below validate MDX frontmatter at build time — every frontmatter field maps to a schema property.

### `recipes`

| Field           | Type                                                        | Required |
|-----------------|-------------------------------------------------------------|----------|
| `title`         | string                                                      | yes      |
| `description`   | string                                                      | yes      |
| `category`      | enum: `"food"`, `"soap-detergent"`, `"household"`, `"preservation"` | yes      |
| `tags`          | array of strings                                            | yes      |
| `prepTime`      | string                                                      | no       |
| `cookTime`      | string                                                      | no       |
| `yield`         | string                                                      | no       |
| `ingredients`   | array of `{ item: string, amount: string, notes?: string }` | no       |
| `publishedDate` | date                                                        | yes      |
| `updatedDate`   | date                                                        | no       |
| `draft`         | boolean (default: false)                                    | no       |
| `image`         | image                                                       | no       |

### `hiking`

| Field            | Type                                                     | Required |
|------------------|----------------------------------------------------------|----------|
| `title`          | string                                                   | yes      |
| `description`    | string                                                   | yes      |
| `tags`           | array of strings                                         | yes      |
| `location`       | string (region/park name)                                | yes      |
| `trailhead`      | string                                                   | no       |
| `distance`       | string                                                   | no       |
| `elevationGain`  | string                                                   | no       |
| `difficulty`     | enum: `"easy"`, `"moderate"`, `"hard"`, `"strenuous"`    | no       |
| `gpxFile`        | string (path to file in `public/gpx/`)                   | no       |
| `tripDate`       | date                                                     | no       |
| `publishedDate`  | date                                                     | yes      |
| `updatedDate`    | date                                                     | no       |
| `draft`          | boolean (default: false)                                 | no       |
| `image`          | image                                                    | no       |

### `garden`

| Field           | Type                                                                                            | Required |
|-----------------|-------------------------------------------------------------------------------------------------|----------|
| `title`         | string                                                                                          | yes      |
| `description`   | string                                                                                          | yes      |
| `tags`          | array of strings                                                                                | yes      |
| `plantName`     | string                                                                                          | no       |
| `zone`          | string (USDA hardiness zone)                                                                    | no       |
| `season`        | enum: `"spring"`, `"summer"`, `"fall"`, `"winter"`, `"year-round"`                              | no       |
| `category`      | enum: `"vegetables"`, `"herbs"`, `"fruit"`, `"flowers"`, `"trees"`, `"soil"`, `"planning"`, `"techniques"` | yes      |
| `publishedDate` | date                                                                                            | yes      |
| `updatedDate`   | date                                                                                            | no       |
| `draft`         | boolean (default: false)                                                                        | no       |
| `image`         | image                                                                                           | no       |

### `guides`

| Field           | Type                                                                                     | Required |
|-----------------|------------------------------------------------------------------------------------------|----------|
| `title`         | string                                                                                   | yes      |
| `description`   | string                                                                                   | yes      |
| `tags`          | array of strings                                                                         | yes      |
| `category`      | enum: `"tech"`, `"finance"`, `"self-sufficiency"`, `"offline"`, `"communication"`, `"other"` | yes      |
| `difficulty`    | enum: `"beginner"`, `"intermediate"`, `"advanced"`                                       | no       |
| `publishedDate` | date                                                                                     | yes      |
| `updatedDate`   | date                                                                                     | no       |
| `draft`         | boolean (default: false)                                                                 | no       |
| `image`         | image                                                                                    | no       |

---

## Project Structure

```
├── .github/
│   └── workflows/
│       └── deploy.yml                  # GitHub Actions → GitHub Pages
│
├── docs/                               # Author documentation (not deployed)
│   ├── getting-started.md              # Setup, install, dev server, deploy
│   ├── content-authoring.md            # How to write content, frontmatter reference
│   ├── collections-reference.md        # Schema details per collection, with examples
│   ├── components-reference.md         # How to use TrailMap, code blocks, embeds in MDX
│   ├── adding-a-collection.md          # Step-by-step: how to add a new content collection
│   ├── templates.md                    # How templates work, how to customize them
│   └── scripts-reference.md            # Usage docs for every script in scripts/
│
├── scripts/                            # Content management tooling
│   ├── new-content.mjs                 # Interactive CLI: create new content from templates
│   ├── templates/                      # Editable templates (one per collection)
│   │   ├── recipe.mdx.tpl
│   │   ├── hiking.mdx.tpl
│   │   ├── garden.mdx.tpl
│   │   └── guide.mdx.tpl
│   └── utils/
│       ├── slugify.mjs                 # Shared slug generation
│       └── prompt.mjs                  # Shared interactive prompt helpers
│
├── public/
│   ├── gpx/                            # GPX files for hiking posts
│   └── attachments/                    # Downloadable files for guides
│
├── src/
│   ├── content/
│   │   ├── config.ts                   # Zod schemas for all collections
│   │   ├── recipes/
│   │   │   └── _example-crackers.mdx
│   │   ├── hiking/
│   │   │   └── _example-trip.mdx
│   │   ├── garden/
│   │   │   └── _example-tomatoes.mdx
│   │   └── guides/
│   │       └── _example-meshtastic.mdx
│   │
│   ├── components/
│   │   ├── TrailMap.svelte             # Leaflet map: GPX track + waypoints
│   │   ├── Search.svelte               # Pagefind search modal
│   │   ├── TagList.astro               # Clickable tag pills
│   │   ├── CategoryNav.astro           # Category filter nav
│   │   ├── RecipeCard.astro            # Recipe listing card
│   │   ├── ContentCard.astro           # Generic listing card
│   │   ├── TableOfContents.astro       # Auto-generated from headings
│   │   └── Breadcrumbs.astro           # Breadcrumb navigation
│   │
│   ├── layouts/
│   │   ├── BaseLayout.astro            # HTML shell, head, global nav, footer
│   │   ├── ArticleLayout.astro         # Single content page (wraps BaseLayout)
│   │   └── ListingLayout.astro         # Collection listing page
│   │
│   └── pages/
│       ├── index.astro                 # Home: recent posts + collection links
│       ├── recipes/
│       │   ├── index.astro
│       │   └── [...slug].astro
│       ├── hiking/
│       │   ├── index.astro
│       │   └── [...slug].astro
│       ├── garden/
│       │   ├── index.astro
│       │   └── [...slug].astro
│       ├── guides/
│       │   ├── index.astro
│       │   └── [...slug].astro
│       ├── tags/
│       │   ├── index.astro             # Tag cloud with counts
│       │   └── [tag].astro             # All content for a tag, cross-collection
│       └── 404.astro
│
├── astro.config.mjs
├── tailwind.config.mjs
├── package.json
└── README.md
```

---

## Docs Folder

The `docs/` folder is for me, the author — it is NOT deployed with the site. Write these as clear, practical reference docs in Markdown.

### `docs/getting-started.md`

- Prerequisites (Node.js version, etc.)
- Clone, install, and run dev server
- How to build locally
- How to deploy (push to main triggers GitHub Actions)
- Environment/config notes

### `docs/content-authoring.md`

- How content collections work (brief conceptual overview)
- Frontmatter = schema: explain the connection clearly
- How to create a new post (using the script OR manually)
- MDX basics: what you can do beyond standard Markdown
- How to embed components in MDX (e.g., `<TrailMap>`)
- How to add images (Astro image optimization)
- How to link to attachments and downloadable files
- Draft mode: set `draft: true` to hide from production
- File naming conventions (slug = filename)

### `docs/collections-reference.md`

- Full frontmatter reference for each collection with copy-paste-ready examples
- Valid enum values for each field
- Notes on optional vs required fields

### `docs/components-reference.md`

- Each available MDX component with props, usage example, and screenshot placeholder
- `<TrailMap gpxFile="/gpx/my-track.gpx" />` — what it does, required props
- How to add new components

### `docs/adding-a-collection.md`

Step-by-step guide for adding a brand new content collection:
1. Add schema to `src/content/config.ts`
2. Create content directory `src/content/{name}/`
3. Create template in `scripts/templates/{name}.mdx.tpl`
4. Register template in `scripts/new-content.mjs`
5. Create listing page `src/pages/{name}/index.astro`
6. Create detail page `src/pages/{name}/[...slug].astro`
7. Add to nav
8. Update docs

### `docs/templates.md`

- Where templates live (`scripts/templates/`)
- Template format: plain MDX with `{{placeholder}}` tokens
- How `new-content.mjs` uses them
- How to edit a template to change default frontmatter or boilerplate content
- How to add a template for a new collection

### `docs/scripts-reference.md`

- Full usage docs for every script in `scripts/`
- `node scripts/new-content.mjs` — interactive walkthrough with example session

---

## Scripts Folder

### `scripts/new-content.mjs`

An interactive Node.js CLI script (no external dependencies beyond what Astro already requires — use `readline` or the `prompts` npm package if already in the dependency tree). It should:

1. Prompt: **Which collection?** (list: recipes, hiking, garden, guides)
2. Prompt: **Title?** (free text)
3. Auto-generate slug from title (lowercase, hyphens, no special chars)
4. Prompt for **collection-specific required fields** based on the chosen collection:
   - Recipes: category (show enum choices), tags (comma-separated)
   - Hiking: location, tags
   - Garden: category (show enum choices), tags
   - Guides: category (show enum choices), tags
5. Set `publishedDate` to today
6. Set `draft: true` by default
7. Read the matching template from `scripts/templates/`, replace `{{placeholders}}` with collected values
8. Write the file to `src/content/{collection}/{slug}.mdx`
9. Print: file path created, and a reminder to start the dev server if not running

The script should be runnable with `node scripts/new-content.mjs` and also wired up as an npm script: `npm run new`.

### `scripts/templates/*.mdx.tpl`

Each template is a plain MDX file with `{{placeholder}}` tokens for values the script fills in. Example for `recipe.mdx.tpl`:

```mdx
---
title: "{{title}}"
description: ""
category: "{{category}}"
tags: [{{tags}}]
prepTime: ""
cookTime: ""
yield: ""
ingredients: []
publishedDate: {{publishedDate}}
draft: true
---

## Overview

<!-- Brief description of what this recipe makes and why -->

## Ingredients

<!-- Or use the frontmatter ingredients array for structured data -->

## Instructions

1. Step one
2. Step two

## Notes

<!-- Tips, variations, storage instructions -->
```

Create similar templates for hiking (include `<TrailMap>` placeholder), garden, and guides (include code block placeholder). The templates should have helpful comment prompts so I know what to fill in.

**Important:** Templates must be easy to edit. If I want to change the default boilerplate for a collection, I just edit the `.tpl` file — no code changes needed.

---

## Pages & Features

### Home Page (`index.astro`)

- Hero section with site title and brief description
- "Recent Posts" section: latest 6–8 entries across ALL collections, sorted by `publishedDate`, displayed as cards
- Section links/cards to each collection (Recipes, Hiking, Garden, Guides)

### Collection Listing Pages (e.g., `recipes/index.astro`)

- Display all entries in that collection as cards
- Filter by category (using the collection-specific category enum) via client-side filtering or generated sub-pages
- Show tags as clickable pills on each card
- Sort by date (newest first)
- Exclude entries with `draft: true` in production builds

### Individual Content Pages (e.g., `recipes/[...slug].astro`)

- Render MDX content with `ArticleLayout`
- Show frontmatter metadata: date, category, tags, and all collection-specific fields
- Auto-generated table of contents from headings
- Breadcrumb navigation
- Previous/Next links within the same collection
- Tags as clickable links to `/tags/[tag]`

### Tag Pages

- `/tags/` — all tags as a cloud or alphabetical list, with post count per tag
- `/tags/[tag]` — all content from ALL collections with that tag, grouped by collection

### Search

- Integrate Pagefind as a post-build step
- Search icon/button in the site header opens a search modal
- Use Pagefind's default UI or a custom Svelte wrapper
- Pagefind should index all non-draft content pages

---

## Interactive Components

### `TrailMap.svelte`

- Accept `gpxFile` prop (path relative to `public/`)
- Dynamically import Leaflet.js (no SSR)
- Parse GPX, render polyline track on OpenStreetMap tiles
- Display waypoints as markers with popup labels (name, elevation if available)
- Fit map bounds to the track extent
- Stretch goal: elevation profile chart below the map
- Use `client:visible` directive in MDX so it only loads when scrolled into view

### `Search.svelte`

- Pagefind UI wrapper or custom implementation
- Triggered from header search button
- Modal/overlay with input and results
- Use `client:idle` directive

---

## Navigation

- **Top nav bar:** site title/logo (links home), links to each collection, search button
- **Mobile:** responsive hamburger menu
- **Breadcrumbs** on all pages below home
- **Footer:** simple, with link back to GitHub repo

---

## Styling Guidelines

- Clean, readable, minimal design — "field notebook" or "wiki" aesthetic
- Good typography: readable body text, clear heading hierarchy
- Responsive: mobile, tablet, desktop
- **Dark mode:** respect system preference via Tailwind, include a toggle in the nav
- Use `@tailwindcss/typography` plugin for prose styling of MDX content
- Consistent card design across listing pages
- Muted, earthy color palette (greens, browns, warm grays) — configurable via Tailwind theme

---

## Example Content

Create one example post per collection demonstrating features. Prefix filenames with `_example-` so they sort to the top and are easy to find/delete:

1. **`_example-crackers.mdx`** — A simple homemade cracker recipe with ingredients in frontmatter, steps, and tags like `["snacks", "baking", "no-processed"]`
2. **`_example-trip.mdx`** — A trip report that uses `<TrailMap gpxFile="/gpx/example-track.gpx" />`. Create a minimal valid GPX file at `public/gpx/example-track.gpx` with a short track and 2–3 waypoints. Include trail metadata in frontmatter.
3. **`_example-tomatoes.mdx`** — A tomato growing guide with zone info, seasonal tips, and tags like `["tomatoes", "summer", "beginner"]`
4. **`_example-meshtastic.mdx`** — A Meshtastic setup guide with code blocks, step-by-step instructions, and tags like `["meshtastic", "mesh-network", "lora", "off-grid"]`

---

## Build & Deploy

- Configure `astro.config.mjs`:
  - `output: 'static'`
  - Set `site` to `https://pwningcode.github.io`
  - Set `base` to `/jasonbarnesnet`
- Add Pagefind as a post-build step (use `astro-pagefind` integration or a postbuild script in `package.json`)
- Create `.github/workflows/deploy.yml`:
  - Trigger on push to `main`
  - Install deps, build, run Pagefind, deploy to GitHub Pages
- `README.md` with: project overview, quick start instructions, link to `docs/` for full documentation

---

## NPM Scripts

Include these in `package.json`:

```json
{
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "new": "node scripts/new-content.mjs",
    "check": "astro check"
  }
}
```

---

## Additional Notes

- All content is filterable by tags across the entire site
- Prefer `client:visible` or `client:idle` for all interactive components to minimize JS payload
- Use Astro's built-in image optimization (`astro:assets`) for any images
- Target perfect Lighthouse scores on static pages
- No external services or API keys required for core functionality
- Keep patterns consistent across collections so adding new ones is straightforward
- The `docs/` and `scripts/` folders are for the author (me) and are NOT part of the deployed site — exclude them from the build output
