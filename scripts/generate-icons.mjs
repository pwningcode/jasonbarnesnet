import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const svgPath = 'public/favicon.svg';
const outDir = 'public/icons';
const BG_COLOR = { r: 248, g: 248, b: 252, alpha: 1 };

fs.mkdirSync(outDir, { recursive: true });

const svgBuffer = fs.readFileSync(svgPath);

// Standard icons (edge-to-edge)
const standardSizes = [
  { size: 192, name: 'icon-192' },
  { size: 512, name: 'icon-512' },
  { size: 32, name: 'icon-32' },
];

for (const { size, name } of standardSizes) {
  await sharp(svgBuffer, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(path.join(outDir, `${name}.png`));
  console.log(`Created ${name}.png (${size}x${size})`);
}

// Apple touch icon (padded — 75% icon centered on background)
{
  const size = 180;
  const iconSize = Math.round(size * 0.75);
  const icon = await sharp(svgBuffer, { density: 300 })
    .resize(iconSize, iconSize)
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BG_COLOR,
    },
  })
    .composite([{ input: icon, gravity: 'centre' }])
    .png()
    .toFile(path.join(outDir, 'apple-touch-icon.png'));
  console.log('Created apple-touch-icon.png (180x180, padded)');
}

// Maskable icons (80% icon centered on background)
for (const size of [192, 512]) {
  const iconSize = Math.round(size * 0.8);
  const icon = await sharp(svgBuffer, { density: 300 })
    .resize(iconSize, iconSize)
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BG_COLOR,
    },
  })
    .composite([{ input: icon, gravity: 'centre' }])
    .png()
    .toFile(path.join(outDir, `icon-maskable-${size}.png`));
  console.log(`Created icon-maskable-${size}.png (${size}x${size})`);
}

console.log('Icon generation complete.');
