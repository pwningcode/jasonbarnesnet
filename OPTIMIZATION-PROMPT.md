# Jason's Field Notes — PWA / SPA / SEO / AEO / PageSpeed / Shareability Optimization Prompt

Optimize the existing Astro + Svelte + Tailwind personal knowledge base site ("Jason's Field Notes") for modern web standards across six categories. The site is statically generated and deployed to GitHub Pages with a custom domain at `https://jasonbarnes.net`. Use the existing `favicon.svg` (🌿 emoji) for app icons and `raw_banner.png` (a 4032×3024 forest mushroom photo) for banner/OG images.

---

## Project Context

- **Framework:** Astro 5.x (static output) with MDX, Svelte 5, Tailwind CSS v4
- **Deployment:** GitHub Pages via GitHub Actions with custom domain `jasonbarnes.net`
- **Site URL:** `https://jasonbarnes.net`
- **Base path:** `/` (root — no subpath)
- **Content collections:** recipes, hiking, garden, guides
- **Existing favicon:** `public/favicon.svg` — an SVG containing the 🌿 emoji
- **Existing banner source:** `public/raw_banner.png` — 4032×3024 PNG (forest mushroom macro photo). Crop from vertical center for all banner/OG sizes.

---

## 1. Progressive Web App (PWA)

### 1.1 Web App Manifest

Create `public/manifest.webmanifest` with:

```json
{
  "name": "Jason's Field Notes — Personal Knowledge Base",
  "short_name": "Field Notes",
  "description": "A personal knowledge base covering recipes, hiking, gardening, and guides.",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#f8f8fc",
  "theme_color": "#8b5cf6",
  "orientation": "any",
  "categories": ["food", "lifestyle", "education"],
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" },
    { "src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml" }
  ]
}
```

### 1.2 App Icons

Create a build script (`scripts/generate-icons.mjs`) that converts `public/favicon.svg` into PNG icons at the required sizes: 192×192 and 512×512 in both standard and maskable variants. Output them to `public/icons/`. Use `sharp` (add as a devDependency). The maskable variants should include safe-zone padding (a centered icon at ~80% of the canvas within a filled `#f8f8fc` background circle or square). Also generate:

- `public/icons/apple-touch-icon.png` — 180×180
- `public/icons/icon-32.png` — 32×32 (for `<link rel="icon">` fallback)

Add an npm script: `"generate-icons": "node scripts/generate-icons.mjs"`

### 1.3 Banner Image Processing

Extend the build script (or create `scripts/generate-banners.mjs`) to process `public/raw_banner.png` (4032×3024) into optimized banner images by cropping from the **vertical center** (keeping the middle horizontal band):

| Output file | Dimensions | Use |
|---|---|---|
| `public/og-default.png` | 1200×630 | Open Graph / social share default image |
| `public/og-default.webp` | 1200×630 | WebP variant for modern browsers |
| `public/banner-twitter.png` | 1200×600 | Twitter card image |
| `public/banner-wide.webp` | 1920×640 | Optional site hero banner |

Cropping strategy: For each target size, extract a horizontal strip from the vertical center of the source image at the target aspect ratio, then resize to the target dimensions. For example, for 1200×630 (≈1.905:1): calculate the crop height as `4032 / 1.905 ≈ 2117px`, center that vertically within the 3024px source (offset ≈ 454px from top), extract the 4032×2117 region, then resize to 1200×630.

Use `sharp` with quality optimization:
- PNG: compression level 9, palette mode if under 256 colors
- WebP: quality 85, effort 6

Add an npm script: `"generate-banners": "node scripts/generate-banners.mjs"`

**IMPORTANT:** Do NOT commit the generated files in `public/icons/` or the processed banners to git. Add them to `.gitignore` and generate them during the CI build via a `prebuild` npm script. The source files (`favicon.svg` and `raw_banner.png`) are the only committed assets.

### 1.4 Service Worker

Create a service worker at `public/sw.js` using a cache-first strategy for static assets and a network-first strategy for HTML pages. It should:

- Precache the app shell: `/`, the manifest, and the main CSS/JS bundles
- Cache navigation requests (HTML pages) with a network-first, falling back to cache strategy
- Cache static assets (images, fonts, CSS, JS) with a cache-first strategy
- Provide an offline fallback page — create `public/offline.html` with a styled "You're offline" message that matches the site's design and offers cached page links
- Handle cache versioning with a `CACHE_VERSION` constant so updates bust the cache
- Clean up old caches on activation

### 1.5 Service Worker Registration

Add to `BaseLayout.astro` `<head>`:

```html
<link rel="manifest" href="/manifest.webmanifest" />
<meta name="theme-color" content="#8b5cf6" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#1e1e2e" media="(prefers-color-scheme: dark)" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Jason's Field Notes" />
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
```

Add service worker registration script in `BaseLayout.astro` (inline, at the end of `<body>`):

```html
<script is:inline>
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js');
    });
  }
</script>
```

---

## 2. Single Page App (SPA) Experience

### 2.1 Astro View Transitions

Enable Astro's built-in View Transitions for SPA-like navigation without a full page reload.

In `BaseLayout.astro`, add the `<ViewTransitions />` component:

```astro
---
import { ViewTransitions } from 'astro:transitions';
// ... existing imports
---
<head>
  <!-- existing meta -->
  <ViewTransitions />
</head>
```

### 2.2 Transition Directives

Add `transition:animate` directives to key layout elements for smooth page transitions:

- **Main content area:** `transition:animate="fade"` on `<main>`
- **Header:** `transition:persist` on `<header>` so it doesn't re-render
- **Search modal:** `transition:persist` on the `<Search>` component

### 2.3 Fix Client-Side Script Lifecycle

With View Transitions enabled, inline scripts tagged `is:inline` in `BaseLayout.astro` (dark mode toggle, mobile menu) will need to use `astro:page-load` event instead of running only on initial load. Refactor the dark mode toggle and mobile menu toggle scripts:

```html
<script is:inline>
  document.addEventListener('astro:page-load', () => {
    // Dark mode toggle
    function toggleTheme() {
      const html = document.documentElement;
      const isDark = html.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }
    document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
    document.getElementById('theme-toggle-mobile')?.addEventListener('click', toggleTheme);

    // Mobile menu toggle
    document.getElementById('mobile-menu-button')?.addEventListener('click', function () {
      const menu = document.getElementById('mobile-menu');
      menu?.classList.toggle('hidden');
    });
  });
</script>
```

### 2.4 Prefetching

Astro's View Transitions automatically enable prefetching. Verify that `prefetch` is not disabled in `astro.config.mjs`. Optionally configure aggressive prefetching:

```js
// astro.config.mjs
export default defineConfig({
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  // ... rest of config
});
```

---

## 3. Search Engine Optimization (SEO)

### 3.1 Update `astro.config.mjs` for Custom Domain

Update the site URL and remove any base path. The config should be:

```js
export default defineConfig({
  site: 'https://jasonbarnes.net',
  output: 'static',
  compressHTML: true,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  integrations: [mdx(), svelte(), pagefind(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
```

After updating `site`, audit all uses of `import.meta.env.BASE_URL` and `Astro.site` in templates. With a custom domain at root, `BASE_URL` will be `/` — existing code that uses `const base = import.meta.env.BASE_URL` should continue to work correctly but verify there's no double-slash issue (e.g., `//recipes/`).

### 3.2 Custom Domain Configuration

Create `public/CNAME` containing:

```
jasonbarnes.net
```

This file is deployed to the root of the GitHub Pages site and tells GitHub to serve from the custom domain.

### 3.3 Sitemap

Install and configure the official Astro sitemap integration:

```bash
npm install @astrojs/sitemap
```

```js
// astro.config.mjs
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  integrations: [mdx(), svelte(), pagefind(), sitemap()],
  // ...
});
```

This auto-generates `sitemap-index.xml` and `sitemap-0.xml` during build.

### 3.4 Robots.txt

Create `public/robots.txt`:

```
User-agent: *
Allow: /

Sitemap: https://jasonbarnes.net/sitemap-index.xml
```

### 3.5 Canonical URLs

Add canonical URL to every page in `BaseLayout.astro`:

```astro
---
const canonicalURL = new URL(Astro.url.pathname, Astro.site);
---
<head>
  <link rel="canonical" href={canonicalURL.href} />
</head>
```

### 3.6 Enhanced Meta Tags

Update `BaseLayout.astro` props and `<head>` to support per-page SEO overrides:

```astro
---
interface Props {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  publishedDate?: Date;
  updatedDate?: Date;
  tags?: string[];
  noindex?: boolean;
}

const {
  title,
  description = 'A personal knowledge base covering recipes, hiking, gardening, and guides.',
  image,
  type = 'website',
  publishedDate,
  updatedDate,
  tags = [],
  noindex = false,
} = Astro.props;

const canonicalURL = new URL(Astro.url.pathname, Astro.site);
const ogImage = image
  ? new URL(image, Astro.site).href
  : new URL('/og-default.png', Astro.site).href;
const fullTitle = title === 'Home' ? "Jason's Field Notes" : `${title} | Jason's Field Notes`;
---
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{fullTitle}</title>
  <meta name="description" content={description} />
  <meta name="generator" content={Astro.generator} />
  <link rel="canonical" href={canonicalURL.href} />
  {noindex && <meta name="robots" content="noindex, nofollow" />}

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32.png" />
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />

  <!-- PWA -->
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#8b5cf6" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#1e1e2e" media="(prefers-color-scheme: dark)" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Jason's Field Notes" />

  <!-- Open Graph -->
  <meta property="og:type" content={type} />
  <meta property="og:url" content={canonicalURL.href} />
  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={ogImage} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="Jason's Field Notes" />
  <meta property="og:locale" content="en_US" />
  {publishedDate && <meta property="article:published_time" content={publishedDate.toISOString()} />}
  {updatedDate && <meta property="article:modified_time" content={updatedDate.toISOString()} />}
  {tags.map((tag) => <meta property="article:tag" content={tag} />)}

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={fullTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImage} />

  <!-- Additional SEO -->
  <meta name="author" content="Jason Barnes" />
  {tags.length > 0 && <meta name="keywords" content={tags.join(', ')} />}

  <!-- ... fonts, ViewTransitions, dark mode script -->
</head>
```

### 3.7 Pass SEO Props Through Layouts

Update `ArticleLayout.astro` to pass article-specific SEO data up to `BaseLayout`:

```astro
<BaseLayout
  title={title}
  description={description}
  type="article"
  publishedDate={publishedDate}
  updatedDate={updatedDate}
  tags={tags}
>
```

Update `ListingLayout.astro` similarly for collection index pages.

---

## 4. Answer Engine Optimization (AEO)

AEO targets AI assistants, voice search, and featured snippets. The key is structured data (JSON-LD) and content formatting.

### 4.1 JSON-LD Structured Data Component

Create `src/components/JsonLd.astro`:

```astro
---
interface Props {
  data: Record<string, any>;
}
const { data } = Astro.props;
---
<script type="application/ld+json" set:html={JSON.stringify(data)} />
```

### 4.2 Site-Wide WebSite Schema

Add to `BaseLayout.astro` (once, on every page):

```astro
<JsonLd data={{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Jason's Field Notes",
  "url": "https://jasonbarnes.net/",
  "description": "A personal knowledge base covering recipes, hiking, gardening, and guides.",
  "author": {
    "@type": "Person",
    "name": "Jason Barnes",
    "url": "https://jasonbarnes.net/"
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://jasonbarnes.net/?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
}} />
```

### 4.3 BreadcrumbList Schema

Update `Breadcrumbs.astro` to emit JSON-LD alongside the visible breadcrumbs:

```astro
---
import JsonLd from './JsonLd.astro';

interface Props {
  items: { label: string; href?: string }[];
}
const { items } = Astro.props;

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://jasonbarnes.net/" },
    ...items.map((item, i) => ({
      "@type": "ListItem",
      "position": i + 2,
      "name": item.label,
      ...(item.href ? { "item": `https://jasonbarnes.net${item.href}` } : {}),
    })),
  ],
};
---
<JsonLd data={breadcrumbSchema} />
<!-- existing breadcrumb HTML -->
```

### 4.4 Recipe Schema (recipes collection)

In `src/pages/recipes/[...slug].astro`, add a `Recipe` JSON-LD block using frontmatter data:

```astro
<JsonLd data={{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": entry.data.title,
  "description": entry.data.description,
  "image": "https://jasonbarnes.net/og-default.png",
  "datePublished": entry.data.publishedDate.toISOString(),
  ...(entry.data.updatedDate ? { "dateModified": entry.data.updatedDate.toISOString() } : {}),
  ...(entry.data.prepTime ? { "prepTime": `PT${parseDuration(entry.data.prepTime)}` } : {}),
  ...(entry.data.cookTime ? { "cookTime": `PT${parseDuration(entry.data.cookTime)}` } : {}),
  ...(entry.data.yield ? { "recipeYield": entry.data.yield } : {}),
  "recipeCategory": entry.data.category,
  "keywords": entry.data.tags.join(", "),
  ...(entry.data.ingredients ? {
    "recipeIngredient": entry.data.ingredients.map(i =>
      `${i.amount} ${i.item}${i.notes ? ` (${i.notes})` : ''}`
    )
  } : {}),
  "author": { "@type": "Person", "name": "Jason Barnes" },
}} />
```

Create a helper function `parseDuration(str)` that converts human-readable times like "30 minutes" or "1 hour" into ISO 8601 duration fragments like "30M" or "1H". Place it in `src/utils/duration.ts`.

### 4.5 Article Schema (all other collections)

For hiking, garden, and guides, add `Article` JSON-LD in each `[...slug].astro`:

```astro
<JsonLd data={{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": entry.data.title,
  "description": entry.data.description,
  "image": "https://jasonbarnes.net/og-default.png",
  "datePublished": entry.data.publishedDate.toISOString(),
  ...(entry.data.updatedDate ? { "dateModified": entry.data.updatedDate.toISOString() } : {}),
  "author": { "@type": "Person", "name": "Jason Barnes" },
  "publisher": {
    "@type": "Person",
    "name": "Jason Barnes",
    "url": "https://jasonbarnes.net/"
  },
  "keywords": entry.data.tags.join(", "),
  "mainEntityOfPage": canonicalURL.href,
}} />
```

For guides with step-by-step instructions, additionally include `HowTo` schema when the content contains numbered steps.

### 4.6 CollectionPage Schema (listing pages)

On each collection's `index.astro`, add `CollectionPage` schema listing the entries:

```astro
<JsonLd data={{
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": title,
  "description": description,
  "url": canonicalURL.href,
  "mainEntity": {
    "@type": "ItemList",
    "itemListElement": sortedEntries.map((entry, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "url": `https://jasonbarnes.net/${collectionName}/${entry.id}/`,
      "name": entry.data.title,
    })),
  },
}} />
```

### 4.7 FAQ Schema for Guides

For guides that contain Q&A-style content, create an MDX component `<FAQ>` that renders both visible content AND `FAQPage` JSON-LD. This makes guide content eligible for rich results and voice assistant answers.

### 4.8 Content Formatting for AEO

Add guidance in `docs/content-authoring.md`:

- Start articles with a concise 1–2 sentence summary that directly answers the implied question (this gets pulled into featured snippets and AI answers)
- Use clear H2/H3 heading structure with question-phrased headings where natural (e.g., "How long do homemade crackers last?" instead of "Storage")
- Include definition-style paragraphs for key terms
- Use numbered lists for procedural/step-by-step content

---

## 5. PageSpeed Optimization

### 5.1 Font Loading Optimization

Replace the current Google Fonts `<link>` tags with a more performant approach:

```html
<!-- Preconnect (keep) -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

<!-- Load fonts with display=swap and preload the most critical weight -->
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
<noscript>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</noscript>
```

**Better alternative:** Self-host the fonts. Download Inter and JetBrains Mono WOFF2 files, place in `public/fonts/`, and use `@font-face` declarations in `global.css` with `font-display: swap`. This eliminates the render-blocking Google Fonts request entirely and improves privacy.

### 5.2 Image Optimization

Ensure all content images use Astro's `<Image>` or `<Picture>` component from `astro:assets` instead of raw `<img>` tags. These provide:

- Automatic WebP/AVIF conversion
- Responsive `srcset` generation
- Lazy loading by default
- Width/height attributes to prevent CLS

Create an MDX component wrapper so authors can easily use optimized images:

Create `src/components/ContentImage.astro`:

```astro
---
import { Image } from 'astro:assets';

interface Props {
  src: ImageMetadata;
  alt: string;
  caption?: string;
}
const { src, alt, caption } = Astro.props;
---
<figure class="my-6">
  <Image
    src={src}
    alt={alt}
    widths={[400, 800, 1200]}
    sizes="(max-width: 768px) 100vw, 800px"
    class="rounded-lg"
    loading="lazy"
    decoding="async"
  />
  {caption && (
    <figcaption class="mt-2 text-center text-sm text-obsidian-500 dark:text-obsidian-400">
      {caption}
    </figcaption>
  )}
</figure>
```

### 5.3 Banner Image Optimization

The `raw_banner.png` is ~14.4 MB. The build scripts from §1.3 handle cropping and resizing, but also ensure:

- Generated OG PNGs are optimized (target < 300 KB for og-default.png)
- Generate WebP variants alongside PNGs for use in `<picture>` elements if the banner is used on the site itself (e.g., hero section)
- The source `raw_banner.png` is NOT served to users — only the processed outputs

### 5.4 Leaflet Lazy Loading

The `TrailMap.svelte` component already uses `client:visible`, which is good. Verify that Leaflet CSS is also loaded dynamically inside the component rather than in the global `<head>`. If Leaflet CSS is loaded globally, move it to a dynamic import inside TrailMap.

### 5.5 Critical CSS / Inline Styles

Astro already handles CSS extraction well for static builds. Ensure:

- No unused CSS frameworks are loaded globally
- The `@tailwindcss/typography` plugin only applies within `.prose` wrappers (which is default behavior)
- Tailwind v4's automatic purging is working (verify the built CSS file size in `dist/`)

### 5.6 Reduce JavaScript Payload

Audit all `client:*` directives:

- `Search.svelte` → `client:idle` ✅ (correct)
- `TrailMap.svelte` → `client:visible` ✅ (correct)
- Ensure NO other components are hydrated unnecessarily
- The dark mode and mobile menu scripts should remain `is:inline` (no framework overhead)

### 5.7 Preload Key Assets

Add resource hints for critical above-the-fold assets:

```html
<link rel="preload" href="/favicon.svg" as="image" type="image/svg+xml" />
```

### 5.8 HTTP Headers

GitHub Pages has limited header control, but add cache hints via a `public/_headers` file for future CDN migration (Netlify/Cloudflare):

```
/icons/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/*.css
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable
```

### 5.9 Build Compression

GitHub Pages serves gzip automatically. Astro's `compressHTML: true` is set in §3.1.

---

## 6. Shareability — Social Media Metadata

### 6.1 Open Graph Protocol (already covered in §3.6)

Ensure the full OG tag set from section 3.6 is implemented. The default OG image uses the center-cropped `raw_banner.png` at 1200×630. Key tags:

- `og:locale` — `en_US`
- `og:site_name` — `Jason's Field Notes`
- `article:published_time` — on article pages
- `article:modified_time` — on article pages with `updatedDate`
- `article:tag` — one per tag, on article pages
- `article:section` — map to the collection category

### 6.2 Twitter Card Tags (already covered in §3.6)

Use `summary_large_image` for pages with OG images, `summary` for pages without. Both are covered in the BaseLayout meta update.

### 6.3 oEmbed Discovery

Create an oEmbed JSON endpoint for link-unfurling services:

Create `public/oembed.json`:

```json
{
  "version": "1.0",
  "type": "link",
  "title": "Jason's Field Notes",
  "author_name": "Jason Barnes",
  "author_url": "https://jasonbarnes.net/",
  "provider_name": "Jason's Field Notes",
  "provider_url": "https://jasonbarnes.net/"
}
```

Add the discovery link in `BaseLayout.astro` `<head>`:

```html
<link rel="alternate" type="application/json+oembed"
  href="https://jasonbarnes.net/oembed.json"
  title={fullTitle} />
```

### 6.4 RSS / Atom Feed

Create an RSS feed for discoverability and shareability. Install `@astrojs/rss`:

```bash
npm install @astrojs/rss
```

Create `src/pages/feed.xml.ts`:

```ts
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const [recipes, hiking, garden, guides] = await Promise.all([
    getCollection('recipes', ({ data }) => data.draft !== true),
    getCollection('hiking', ({ data }) => data.draft !== true),
    getCollection('garden', ({ data }) => data.draft !== true),
    getCollection('guides', ({ data }) => data.draft !== true),
  ]);

  const allEntries = [
    ...recipes.map(e => ({ ...e, _collection: 'recipes' })),
    ...hiking.map(e => ({ ...e, _collection: 'hiking' })),
    ...garden.map(e => ({ ...e, _collection: 'garden' })),
    ...guides.map(e => ({ ...e, _collection: 'guides' })),
  ].sort((a, b) => b.data.publishedDate.valueOf() - a.data.publishedDate.valueOf());

  return rss({
    title: "Jason's Field Notes",
    description: 'A personal knowledge base covering recipes, hiking, gardening, and guides.',
    site: context.site!,
    items: allEntries.map(entry => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.publishedDate,
      link: `/${entry._collection}/${entry.id}/`,
      categories: entry.data.tags,
    })),
    customData: '<language>en-us</language>',
  });
}
```

Add RSS autodiscovery to `BaseLayout.astro` `<head>`:

```html
<link rel="alternate" type="application/rss+xml" title="Jason's Field Notes" href="/feed.xml" />
```

### 6.5 Share-Friendly URL Structure

Ensure all URLs are clean, descriptive, and permanent:

- ✅ `https://jasonbarnes.net/recipes/homemade-crackers/` — clean and memorable
- Add `rel="noopener"` to all external links for security
- Ensure trailing slashes are consistent (Astro's default is trailing slash)

### 6.6 Social Share Component (optional enhancement)

Create `src/components/ShareLinks.astro` for article pages:

```astro
---
interface Props {
  title: string;
  url: string;
}
const { title, url } = Astro.props;
const encodedTitle = encodeURIComponent(title);
const encodedUrl = encodeURIComponent(url);
---
<div class="flex items-center gap-3 mt-6">
  <span class="text-sm text-obsidian-500 dark:text-obsidian-400">Share:</span>
  <a href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
     target="_blank" rel="noopener noreferrer" aria-label="Share on X/Twitter"
     class="text-obsidian-400 hover:text-violet-500 transition-colors">
    <!-- X/Twitter icon SVG -->
  </a>
  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
     target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"
     class="text-obsidian-400 hover:text-violet-500 transition-colors">
    <!-- LinkedIn icon SVG -->
  </a>
  <button onclick="navigator.clipboard.writeText(window.location.href)"
     aria-label="Copy link" class="text-obsidian-400 hover:text-violet-500 transition-colors">
    <!-- Link/clipboard icon SVG -->
  </button>
</div>
```

Include this in `ArticleLayout.astro` after the content, before the prev/next nav.

---

## Implementation Checklist

### Files to CREATE:
- [ ] `public/manifest.webmanifest`
- [ ] `public/sw.js` (service worker)
- [ ] `public/offline.html` (offline fallback)
- [ ] `public/robots.txt`
- [ ] `public/CNAME` (custom domain file for GitHub Pages)
- [ ] `public/oembed.json`
- [ ] `scripts/generate-icons.mjs`
- [ ] `scripts/generate-banners.mjs`
- [ ] `src/components/JsonLd.astro`
- [ ] `src/components/ContentImage.astro`
- [ ] `src/components/ShareLinks.astro` (optional)
- [ ] `src/pages/feed.xml.ts`
- [ ] `src/utils/duration.ts`

### Files to MODIFY:
- [ ] `astro.config.mjs` — update `site` to `https://jasonbarnes.net`, add `sitemap` integration, `compressHTML`, `prefetch`
- [ ] `package.json` — add `@astrojs/sitemap`, `@astrojs/rss`, `sharp` deps; add `generate-icons`, `generate-banners`, `prebuild` scripts
- [ ] `.gitignore` — add `public/icons/`, `public/og-default.png`, `public/og-default.webp`, `public/banner-twitter.png`, `public/banner-wide.webp`
- [ ] `src/layouts/BaseLayout.astro` — full `<head>` rewrite with OG, Twitter, PWA, canonical, ViewTransitions, RSS, oEmbed, JSON-LD, font optimization; update site branding to "Jason's Field Notes"
- [ ] `src/layouts/ArticleLayout.astro` — pass SEO props to BaseLayout, add ShareLinks
- [ ] `src/layouts/ListingLayout.astro` — pass SEO props to BaseLayout
- [ ] `src/pages/index.astro` — update hero title to "Jason's Field Notes", pass props to BaseLayout
- [ ] `src/pages/recipes/[...slug].astro` — add Recipe JSON-LD
- [ ] `src/pages/hiking/[...slug].astro` — add Article JSON-LD
- [ ] `src/pages/garden/[...slug].astro` — add Article JSON-LD
- [ ] `src/pages/guides/[...slug].astro` — add Article + HowTo JSON-LD
- [ ] `src/pages/recipes/index.astro` (and other listing pages) — add CollectionPage JSON-LD
- [ ] `src/components/Breadcrumbs.astro` — add BreadcrumbList JSON-LD
- [ ] `src/content.config.ts` — optionally add `ogImage` field to schemas

### Dependencies to ADD:
```bash
npm install @astrojs/sitemap @astrojs/rss
npm install -D sharp
```

### npm scripts to ADD:
```json
{
  "generate-icons": "node scripts/generate-icons.mjs",
  "generate-banners": "node scripts/generate-banners.mjs",
  "prebuild": "npm run generate-icons && npm run generate-banners"
}
```

### GitHub Actions Update:
The existing `deploy.yml` runs `npm run build`. Since `prebuild` is a standard npm lifecycle script, it will run automatically before `build`. No workflow changes needed unless you want to cache the generated icons/banners between builds.

---

## Validation & Testing

After implementation, verify:

1. **PWA:** Run Lighthouse PWA audit — should pass installability, offline support, and manifest checks
2. **SPA:** Navigate between pages — no full reloads, smooth transitions, header persists
3. **SEO:** Validate structured data at https://validator.schema.org and https://search.google.com/test/rich-results
4. **AEO:** Check that JSON-LD for Recipe, Article, BreadcrumbList, and WebSite all validate
5. **PageSpeed:** Run Lighthouse performance audit — target 95+ on all four categories for static pages
6. **Shareability:** Test URLs in the Twitter Card Validator, Facebook Sharing Debugger, and LinkedIn Post Inspector — verify the mushroom banner image renders correctly as the OG image
7. **RSS:** Validate feed at https://validator.w3.org/feed/
8. **Custom Domain:** Verify `https://jasonbarnes.net` resolves, HTTPS works, and `www` redirects properly
