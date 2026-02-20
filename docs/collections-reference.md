# Collections Reference

Full frontmatter reference for each collection with copy-paste-ready examples.

## Recipes

**Directory:** `src/content/recipes/`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | yes | |
| `description` | string | yes | |
| `category` | enum | yes | `"food"`, `"soap-detergent"`, `"household"`, `"preservation"` |
| `tags` | string[] | yes | |
| `prepTime` | string | no | e.g., `"15 min"` |
| `cookTime` | string | no | e.g., `"30 min"` |
| `yield` | string | no | e.g., `"4 servings"` |
| `ingredients` | array | no | `{ item, amount, notes? }` objects |
| `publishedDate` | date | yes | `YYYY-MM-DD` |
| `updatedDate` | date | no | |
| `draft` | boolean | no | Default: `false` |
| `image` | image | no | |

### Example

```yaml
---
title: "Sourdough Bread"
description: "A basic sourdough loaf with a crispy crust and open crumb."
category: "food"
tags: ["bread", "sourdough", "fermentation"]
prepTime: "30 min"
cookTime: "45 min"
yield: "1 loaf"
ingredients:
  - { item: "bread flour", amount: "500g" }
  - { item: "water", amount: "350g", notes: "room temperature" }
  - { item: "sourdough starter", amount: "100g", notes: "active and bubbly" }
  - { item: "salt", amount: "10g" }
publishedDate: 2025-06-15
draft: false
---
```

## Hiking

**Directory:** `src/content/hiking/`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | yes | |
| `description` | string | yes | |
| `tags` | string[] | yes | |
| `location` | string | yes | Region or park name |
| `trailhead` | string | no | |
| `distance` | string | no | e.g., `"8.5 miles round trip"` |
| `elevationGain` | string | no | e.g., `"2,400 ft"` |
| `difficulty` | enum | no | `"easy"`, `"moderate"`, `"hard"`, `"strenuous"` |
| `gpxFile` | string | no | Path to file in `public/gpx/` |
| `tripDate` | date | no | |
| `publishedDate` | date | yes | |
| `updatedDate` | date | no | |
| `draft` | boolean | no | Default: `false` |
| `image` | image | no | |

### Example

```yaml
---
title: "Eagle Creek to Tunnel Falls"
description: "Classic Columbia River Gorge hike along a cliff-hugging trail to a stunning waterfall."
tags: ["waterfall", "gorge", "day-hike"]
location: "Columbia River Gorge"
trailhead: "Eagle Creek Trailhead"
distance: "12 miles round trip"
elevationGain: "1,200 ft"
difficulty: "moderate"
gpxFile: "/gpx/eagle-creek.gpx"
tripDate: 2025-07-04
publishedDate: 2025-07-10
draft: false
---
```

## Garden

**Directory:** `src/content/garden/`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | yes | |
| `description` | string | yes | |
| `tags` | string[] | yes | |
| `plantName` | string | no | Scientific or common name |
| `zone` | string | no | USDA hardiness zone, e.g., `"5-9"` |
| `season` | enum | no | `"spring"`, `"summer"`, `"fall"`, `"winter"`, `"year-round"` |
| `category` | enum | yes | `"vegetables"`, `"herbs"`, `"fruit"`, `"flowers"`, `"trees"`, `"soil"`, `"planning"`, `"techniques"` |
| `publishedDate` | date | yes | |
| `updatedDate` | date | no | |
| `draft` | boolean | no | Default: `false` |
| `image` | image | no | |

### Example

```yaml
---
title: "Growing Basil"
description: "How to grow basil from seed to harvest, indoors or out."
tags: ["basil", "herbs", "beginner", "summer"]
plantName: "Basil (Ocimum basilicum)"
zone: "4-10"
season: "summer"
category: "herbs"
publishedDate: 2025-04-01
draft: false
---
```

## Guides

**Directory:** `src/content/guides/`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | yes | |
| `description` | string | yes | |
| `tags` | string[] | yes | |
| `category` | enum | yes | `"tech"`, `"finance"`, `"self-sufficiency"`, `"offline"`, `"communication"`, `"other"` |
| `difficulty` | enum | no | `"beginner"`, `"intermediate"`, `"advanced"` |
| `publishedDate` | date | yes | |
| `updatedDate` | date | no | |
| `draft` | boolean | no | Default: `false` |
| `image` | image | no | |

### Example

```yaml
---
title: "Setting Up a Home Server with Proxmox"
description: "Turn old hardware into a powerful home lab with Proxmox VE."
tags: ["homelab", "proxmox", "self-hosting"]
category: "tech"
difficulty: "intermediate"
publishedDate: 2025-05-20
draft: false
---
```
