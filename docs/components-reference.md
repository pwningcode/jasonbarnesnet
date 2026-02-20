# Components Reference

## Interactive Components (Svelte)

### TrailMap

Displays a Leaflet map with a GPX track and waypoints.

**File:** `src/components/TrailMap.svelte`

**Props:**

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `gpxFile` | string | yes | Path to GPX file (must include base path) |

**Usage in MDX:**

```mdx
import TrailMap from '../../components/TrailMap.svelte';

<TrailMap gpxFile="/gpx/my-track.gpx" client:visible />
```

**Notes:**
- Place GPX files in `public/gpx/`
- Uses `client:visible` so the map only loads when scrolled into view
- Automatically fits map bounds to the track
- Waypoints display as markers with popup labels showing name and elevation

### Search

Search modal powered by Pagefind.

**File:** `src/components/Search.svelte`

**Usage:** Automatically included in the BaseLayout. Triggered by:
- Clicking the search icon in the nav bar
- Pressing `Ctrl/Cmd + K`

**Notes:**
- Search only works after running `npm run build` (Pagefind indexes the built HTML)
- During dev mode, search will show a message to build first

## Astro Components

### TagList

Displays tags as clickable pill links.

**File:** `src/components/TagList.astro`

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `tags` | string[] | required | Array of tag strings |
| `size` | `"sm"` \| `"md"` | `"sm"` | Size variant |

### CategoryNav

Horizontal category filter pills.

**File:** `src/components/CategoryNav.astro`

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `categories` | string[] | Array of category values |
| `activeCategory` | string? | Currently selected category |
| `baseUrl` | string | Base URL for the collection listing |

### ContentCard

Generic content listing card.

**File:** `src/components/ContentCard.astro`

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `title` | string | Post title |
| `description` | string | Post description |
| `date` | Date | Published date |
| `tags` | string[] | Tags array |
| `category` | string | Category label |
| `href` | string | Link URL |

### RecipeCard

Recipe-specific card with time/yield metadata.

**File:** `src/components/RecipeCard.astro`

**Props:** Same as ContentCard, plus:

| Prop | Type | Description |
|------|------|-------------|
| `prepTime` | string? | Preparation time |
| `cookTime` | string? | Cooking time |
| `yield` | string? | Recipe yield |

### TableOfContents

Auto-generated from page headings.

**File:** `src/components/TableOfContents.astro`

Shows h2 and h3 headings as a navigable list. Automatically included in ArticleLayout.

### Breadcrumbs

Breadcrumb navigation.

**File:** `src/components/Breadcrumbs.astro`

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `items` | `{ label, href? }[]` | Breadcrumb items (last has no href) |

## Adding a New Component

1. Create the component in `src/components/`
2. For interactive components, use Svelte and a `client:*` directive
3. For static components, use Astro (`.astro`)
4. Import and use in MDX files or layouts
