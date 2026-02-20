import sharp from 'sharp';

const SOURCE = 'public/raw_banner.png';
const SOURCE_WIDTH = 4032;
const SOURCE_HEIGHT = 3024;

const targets = [
  { name: 'public/og-default.png', width: 1200, height: 630, format: 'png' },
  { name: 'public/og-default.webp', width: 1200, height: 630, format: 'webp' },
  { name: 'public/banner-twitter.png', width: 1200, height: 600, format: 'png' },
  { name: 'public/banner-wide.webp', width: 1920, height: 640, format: 'webp' },
];

for (const target of targets) {
  const aspectRatio = target.width / target.height;

  // Calculate crop region from vertical center
  let cropWidth = SOURCE_WIDTH;
  let cropHeight = Math.round(SOURCE_WIDTH / aspectRatio);

  if (cropHeight > SOURCE_HEIGHT) {
    cropHeight = SOURCE_HEIGHT;
    cropWidth = Math.round(SOURCE_HEIGHT * aspectRatio);
  }

  const left = Math.round((SOURCE_WIDTH - cropWidth) / 2);
  const top = Math.round((SOURCE_HEIGHT - cropHeight) / 2);

  let pipeline = sharp(SOURCE)
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .resize(target.width, target.height);

  if (target.format === 'png') {
    pipeline = pipeline.png({ compressionLevel: 9 });
  } else {
    pipeline = pipeline.webp({ quality: 85, effort: 6 });
  }

  await pipeline.toFile(target.name);
  console.log(`Created ${target.name} (${target.width}x${target.height})`);
}

console.log('Banner generation complete.');
