# Templates

## Overview

Templates are used by `scripts/new-content.mjs` to generate new content files with the correct frontmatter structure and boilerplate content.

## Where Templates Live

```
scripts/templates/
├── recipe.mdx.tpl
├── hiking.mdx.tpl
├── garden.mdx.tpl
└── guide.mdx.tpl
```

## Template Format

Templates are plain MDX files with `{{placeholder}}` tokens. When `new-content.mjs` runs, it replaces the tokens with values collected from the interactive prompts.

### Available Tokens

| Token | Replaced With |
|-------|--------------|
| `{{title}}` | The title entered by the user |
| `{{category}}` | The selected category |
| `{{tags}}` | Comma-separated quoted tags |
| `{{publishedDate}}` | Today's date (YYYY-MM-DD) |
| `{{location}}` | Location (hiking only) |

## How `new-content.mjs` Uses Them

1. User selects a collection
2. Script reads the matching `.tpl` file
3. Collected values replace `{{placeholder}}` tokens
4. Result is written to `src/content/{collection}/{slug}.mdx`

## Editing Templates

To change the default boilerplate for a collection, edit the `.tpl` file directly. No code changes needed — the script reads the template at runtime.

For example, to add a new section to all recipe files:

1. Open `scripts/templates/recipe.mdx.tpl`
2. Add your section (e.g., `## Nutrition Info`)
3. Save — the next `npm run new` for recipes will include it

## Adding a Template for a New Collection

1. Create `scripts/templates/{collection}.mdx.tpl`
2. Include frontmatter with `{{placeholder}}` tokens matching the schema
3. Add helpful MDX comment prompts for the author
4. Register it in `scripts/new-content.mjs` (see [Adding a Collection](./adding-a-collection.md))
