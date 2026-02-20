# Getting Started

## Prerequisites

- **Node.js** 20 or later
- **npm** (comes with Node.js)
- **Git**

## Setup

```bash
git clone https://github.com/pwningcode/jasonbarnesnet.git
cd jasonbarnesnet
npm install
```

## Development

Start the dev server:

```bash
npm run dev
```

The site will be available at `http://localhost:4321/`.

## Building

Build the site for production:

```bash
npm run build
```

Output goes to `dist/`. Pagefind runs automatically after the build to generate the search index.

Preview the built site:

```bash
npm run preview
```

## Deploying

Push to `main` to trigger the GitHub Actions workflow, which builds and deploys to GitHub Pages automatically.

The site is deployed at: `https://pwningcode.github.io/`

## Configuration

Key files:

- `astro.config.mjs` — framework config, integrations, site URL
- `src/styles/global.css` — Tailwind v4 theme (colors, fonts)
- `src/content.config.ts` — content collection schemas

## NPM Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `astro dev` | Start development server |
| `build` | `astro build` | Build for production |
| `preview` | `astro preview` | Preview production build |
| `new` | `node scripts/new-content.mjs` | Create new content interactively |
| `check` | `astro check` | Run TypeScript checks |
