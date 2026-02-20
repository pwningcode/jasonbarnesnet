#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { slugify } from './utils/slugify.mjs';
import { createInterface, ask, choose } from './utils/prompt.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const collections = {
  recipes: {
    categories: ['food', 'soap-detergent', 'household', 'preservation'],
    template: 'recipe.mdx.tpl',
  },
  hiking: {
    categories: null, // No category enum; uses location instead
    template: 'hiking.mdx.tpl',
  },
  garden: {
    categories: ['vegetables', 'herbs', 'fruit', 'flowers', 'trees', 'soil', 'planning', 'techniques'],
    template: 'garden.mdx.tpl',
  },
  guides: {
    categories: ['tech', 'finance', 'self-sufficiency', 'offline', 'communication', 'preparedness', 'content-creation', 'fitness', 'other'],
    template: 'guide.mdx.tpl',
  },
  music: {
    categories: ['technique', 'reference', 'performance', 'gear'],
    template: 'music.mdx.tpl',
  },
};

async function main() {
  const rl = createInterface();

  try {
    console.log('\n🌿 New Content Creator\n');

    // 1. Choose collection
    const collectionName = await choose(
      rl,
      'Which collection?',
      Object.keys(collections)
    );

    const config = collections[collectionName];

    // 2. Get title
    const title = await ask(rl, '\nTitle: ');
    if (!title) {
      console.log('Title is required.');
      process.exit(1);
    }

    // 3. Auto-generate slug
    const slug = slugify(title);
    console.log(`Slug: ${slug}`);

    // 4. Collection-specific fields
    const replacements = {
      title,
      publishedDate: new Date().toISOString().split('T')[0],
    };

    if (collectionName === 'hiking') {
      // Hiking uses location instead of category
      replacements.location = await ask(rl, '\nLocation (region/park name): ');
    } else if (config.categories) {
      // Other collections use category enum
      replacements.category = await choose(rl, 'Category:', config.categories);
    }

    // Tags (all collections)
    const tagsInput = await ask(rl, '\nTags (comma-separated): ');
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => `"${t}"`)
      .join(', ');
    replacements.tags = tags;

    // 5. Read and fill template
    const templatePath = path.join(__dirname, 'templates', config.template);
    let content = fs.readFileSync(templatePath, 'utf-8');

    for (const [key, value] of Object.entries(replacements)) {
      content = content.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    }

    // 6. Write file
    const contentDir = path.join(projectRoot, 'src', 'content', collectionName);
    fs.mkdirSync(contentDir, { recursive: true });

    const filePath = path.join(contentDir, `${slug}.mdx`);

    if (fs.existsSync(filePath)) {
      const overwrite = await ask(rl, `\nFile already exists: ${slug}.mdx. Overwrite? (y/N): `);
      if (overwrite.toLowerCase() !== 'y') {
        console.log('Aborted.');
        process.exit(0);
      }
    }

    fs.writeFileSync(filePath, content);

    console.log(`\n✅ Created: src/content/${collectionName}/${slug}.mdx`);
    console.log('   Draft mode is ON — set draft: false when ready to publish.');
    console.log('   Start the dev server with: npm run dev\n');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
