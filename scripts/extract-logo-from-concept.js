const sharp = require('sharp');
const fs = require('fs');

const src =
  'C:/Users/Ali/.cursor/projects/d-My-Repos-kidytoy-backend/assets/c__Users_Ali_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_photo_5857237577088307085_w_-_Copy-585c3da8-4326-4242-ae49-4291cf44375c.png';

async function extractTransparent(extract) {
  const {data, info} = await sharp(src)
    .extract(extract)
    .ensureAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});

  for (let i = 0; i < info.width * info.height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    if (r > 225 && g > 225 && b > 215) {
      const dist = Math.min(r, g, b);
      data[i * 4 + 3] = dist >= 245 ? 0 : Math.round((255 * (245 - dist)) / 20);
    }
  }

  return sharp(data, {
    raw: {width: info.width, height: info.height, channels: 4},
  }).trim({threshold: 10});
}

async function main() {
  fs.mkdirSync('public/icons', {recursive: true});

  // Debug horizontal slices through the logo stack
  for (let y = 140; y <= 340; y += 20) {
    await sharp(src)
      .extract({left: 60, top: y, width: 250, height: 20})
      .png()
      .toFile(`tmp-slice-${y}.png`);
  }

  // Mark only — stop before wordmark (~300)
  await (
    await extractTransparent({left: 100, top: 148, width: 180, height: 148})
  )
    .png()
    .toFile('public/images/logo-mark.png');

  await (
    await extractTransparent({left: 100, top: 148, width: 180, height: 148})
  )
    .resize({
      width: 512,
      height: 512,
      fit: 'contain',
      background: {r: 0, g: 0, b: 0, alpha: 0},
      kernel: 'lanczos3',
    })
    .png()
    .toFile('public/images/logo-mark-512.png');

  // Lockup: mark + wordmark, no tagline
  await (
    await extractTransparent({left: 60, top: 145, width: 260, height: 225})
  )
    .png()
    .toFile('public/images/Logo.png');

  await (
    await extractTransparent({left: 60, top: 145, width: 260, height: 225})
  )
    .resize({width: 720, kernel: 'lanczos3'})
    .png()
    .toFile('public/images/Logo-lockup.png');

  // Wordmark only
  await (
    await extractTransparent({left: 55, top: 312, width: 270, height: 55})
  )
    .png()
    .toFile('public/images/logo-wordmark.png');

  // App icon from clean mark
  const mk = await sharp('public/images/logo-mark-512.png')
    .resize(400, 400, {
      fit: 'contain',
      background: {r: 0, g: 0, b: 0, alpha: 0},
    })
    .png()
    .toBuffer();

  const base = await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: {r: 255, g: 255, b: 255, alpha: 1},
    },
  })
    .composite([{input: mk, gravity: 'centre'}])
    .png()
    .toBuffer();

  const rounded = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="96" ry="96" fill="white"/></svg>',
  );

  await sharp(base)
    .composite([{input: rounded, blend: 'dest-in'}])
    .png()
    .toFile('public/images/logo-icon.png');

  const sizes = [
    ['public/apple-touch-icon.png', 180],
    ['public/images/apple-touch-icon.png', 180],
    ['public/icons/icon-16x16.png', 16],
    ['public/icons/icon-32x32.png', 32],
    ['public/icons/icon-128x128.png', 128],
    ['public/icons/icon-192x192.png', 192],
    ['public/favicon.png', 32],
  ];

  for (const [out, size] of sizes) {
    await sharp('public/images/logo-icon.png').resize(size, size).png().toFile(out);
    console.log('wrote', out);
  }

  console.log('extraction complete');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
