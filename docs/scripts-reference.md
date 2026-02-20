# Scripts Reference

## `new-content.mjs`

Interactive CLI for creating new content files from templates.

### Usage

```bash
npm run new
```

Or directly:

```bash
node scripts/new-content.mjs
```

### Example Session

```
🌿 New Content Creator

Which collection?
  1. recipes
  2. hiking
  3. garden
  4. guides
Enter choice (1-4): 4

Title: Setting Up Wireguard VPN
Slug: setting-up-wireguard-vpn

Category:
  1. tech
  2. finance
  3. self-sufficiency
  4. offline
  5. communication
  6. other
Enter choice (1-6): 1

Tags (comma-separated): wireguard, vpn, networking, self-hosting

✅ Created: src/content/guides/setting-up-wireguard-vpn.mdx
   Draft mode is ON — set draft: false when ready to publish.
   Start the dev server with: npm run dev
```

### What It Does

1. Prompts you to choose a collection
2. Asks for a title and auto-generates a URL slug
3. Asks for collection-specific required fields:
   - **Recipes:** category (enum), tags
   - **Hiking:** location, tags
   - **Garden:** category (enum), tags
   - **Guides:** category (enum), tags
4. Sets `publishedDate` to today and `draft: true`
5. Reads the matching template from `scripts/templates/`
6. Replaces `{{placeholder}}` tokens with your values
7. Writes the file to `src/content/{collection}/{slug}.mdx`

### Notes

- If a file with the same slug already exists, you'll be asked to confirm overwrite
- All new content is created as drafts — set `draft: false` to publish
- Tags should be comma-separated (spaces are trimmed)

## Utility Modules

### `scripts/utils/slugify.mjs`

Converts a string to a URL-friendly slug.

```javascript
import { slugify } from './utils/slugify.mjs';
slugify('My Awesome Post!'); // "my-awesome-post"
```

### `scripts/utils/prompt.mjs`

Readline helpers for interactive prompts.

- `createInterface()` — creates a readline interface
- `ask(rl, question)` — asks a question, returns answer
- `choose(rl, question, options)` — shows numbered list, returns selection
