const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const potrace = require('potrace');
const {promisify} = require('util');

const trace = promisify(potrace.trace);
const src =
  'C:/Users/Ali/.cursor/projects/d-My-Repos-kidytoy-backend/assets/c__Users_Ali_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_download-895f8866-37f2-4017-8216-7bc849362123.png';

const COLORS = {
  purple: {hex: '#7667D7', match: (r, g, b) => b > r && b > g && r > 80 && r < 160 && g < 140},
  yellow: {hex: '#FDB825', match: (r, g, b) => r > 200 && g > 140 && b < 100},
  red: {hex: '#FC6562', match: (r, g, b) => r > 200 && g < 150 && b < 150 && r > g + 40},
  teal: {hex: '#33B496', match: (r, g, b) => g > 140 && b > 110 && g > r && b > r - 20 && r < 120},
};

function extractPathD(svg) {
  const match = svg.match(/d="([^"]+)"/);
  return match ? match[1] : '';
}

async function maskColor(rgba, w, h, matcher) {
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const a = rgba[i * 4 + 3];
    const on = a > 200 && matcher(r, g, b);
    out[i * 4] = on ? 0 : 255;
    out[i * 4 + 1] = on ? 0 : 255;
    out[i * 4 + 2] = on ? 0 : 255;
    out[i * 4 + 3] = 255;
  }
  return sharp(out, {raw: {width: w, height: h, channels: 4}}).png().toBuffer();
}

async function main() {
  const {data, info} = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});
  const w = info.width;
  const h = info.height;

  // content bbox
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a > 10 && !(r > 250 && g > 250 && b > 250)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const pad = 8;
  const side = Math.max(cw, ch) + pad * 2;

  // Crop + pad to square transparent
  const cropped = await sharp(src)
    .extract({left: minX, top: minY, width: cw, height: ch})
    .ensureAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});

  // Make white transparent for PNG assets
  const pngData = Buffer.from(cropped.data);
  for (let i = 0; i < cropped.info.width * cropped.info.height; i++) {
    if (pngData[i * 4] > 250 && pngData[i * 4 + 1] > 250 && pngData[i * 4 + 2] > 250) {
      pngData[i * 4 + 3] = 0;
    }
  }

  await sharp(pngData, {
    raw: {
      width: cropped.info.width,
      height: cropped.info.height,
      channels: 4,
    },
  })
    .resize(512, 512, {
      fit: 'contain',
      background: {r: 0, g: 0, b: 0, alpha: 0},
    })
    .png()
    .toFile('public/images/logo-mark.png');

  // Trace each color from full image for accurate paths
  const paths = {};
  for (const [name, conf] of Object.entries(COLORS)) {
    const mask = await maskColor(data, w, h, conf.match);
    const svg = await trace(mask, {
      color: conf.hex,
      background: 'transparent',
      threshold: 128,
      optTolerance: 0.2,
      turdSize: 20,
    });
    paths[name] = {d: extractPathD(svg), fill: conf.hex};
    console.log(name, 'path length', paths[name].d.length);
  }

  // Normalize paths into a 0..100 viewBox based on content bbox
  // potrace uses image pixel coords; shift by -minX,-minY and scale to 100
  const scale = 100 / Math.max(cw, ch);
  const ox = (Math.max(cw, ch) - cw) / 2;
  const oy = (Math.max(cw, ch) - ch) / 2;

  function transformD(d) {
    // simple path transform: parse numbers and map
    return d.replace(/(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi, (num) => {
      // This blindly scales all numbers - breaks because x and y need different offsets.
      // Better approach: use SVG transform on groups instead.
      return num;
    });
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX - pad} ${minY - pad} ${cw + pad * 2} ${ch + pad * 2}" fill="none" role="img" aria-label="KidyToy">
  <path fill="${paths.purple.fill}" d="${paths.purple.d}"/>
  <path fill="${paths.yellow.fill}" d="${paths.yellow.d}"/>
  <path fill="${paths.red.fill}" d="${paths.red.d}"/>
  <path fill="${paths.teal.fill}" d="${paths.teal.d}"/>
</svg>
`;

  // Cleaner normalized SVG with transform
  const normalized = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" role="img" aria-label="KidyToy">
  <g transform="translate(${((pad + ox) * scale).toFixed(3)} ${((pad + oy) * scale).toFixed(3)}) scale(${scale.toFixed(6)}) translate(${-minX} ${-minY})">
    <path fill="${paths.purple.fill}" d="${paths.purple.d}"/>
    <path fill="${paths.yellow.fill}" d="${paths.yellow.d}"/>
    <path fill="${paths.red.fill}" d="${paths.red.d}"/>
    <path fill="${paths.teal.fill}" d="${paths.teal.d}"/>
  </g>
</svg>
`;

  fs.writeFileSync('public/images/logo-mark.svg', normalized);
  fs.writeFileSync('public/favicon.svg', `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="KidyToy">
  <rect width="100" height="100" rx="22" fill="#FFFFFF"/>
  <g transform="translate(10 10) scale(0.8)">
    <g transform="translate(${((pad + ox) * scale).toFixed(3)} ${((pad + oy) * scale).toFixed(3)}) scale(${scale.toFixed(6)}) translate(${-minX} ${-minY})">
      <path fill="${paths.purple.fill}" d="${paths.purple.d}"/>
      <path fill="${paths.yellow.fill}" d="${paths.yellow.d}"/>
      <path fill="${paths.red.fill}" d="${paths.red.d}"/>
      <path fill="${paths.teal.fill}" d="${paths.teal.d}"/>
    </g>
  </g>
</svg>
`);

  // Prefer traced paths for accuracy (matches source export)
  fs.writeFileSync('public/images/Logo.svg', normalized);
  fs.writeFileSync('public/images/logo-icon.svg', `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="KidyToy">
  <rect width="100" height="100" rx="22" fill="#FFFFFF"/>
  <g transform="translate(10 10) scale(0.8)">
    <g transform="translate(${((pad + ox) * scale).toFixed(3)} ${((pad + oy) * scale).toFixed(3)}) scale(${scale.toFixed(6)}) translate(${-minX} ${-minY})">
      <path fill="${paths.purple.fill}" d="${paths.purple.d}"/>
      <path fill="${paths.yellow.fill}" d="${paths.yellow.d}"/>
      <path fill="${paths.red.fill}" d="${paths.red.d}"/>
      <path fill="${paths.teal.fill}" d="${paths.teal.d}"/>
    </g>
  </g>
</svg>
`);

  // Generate PNG icons from traced SVG via sharp
  const iconSvg = fs.readFileSync('public/images/logo-icon.svg');
  const sizes = [
    ['public/apple-touch-icon.png', 180],
    ['public/images/apple-touch-icon.png', 180],
    ['public/icons/icon-16x16.png', 16],
    ['public/icons/icon-32x32.png', 32],
    ['public/icons/icon-128x128.png', 128],
    ['public/icons/icon-192x192.png', 192],
    ['public/favicon.png', 32],
  ];
  fs.mkdirSync('public/icons', {recursive: true});
  for (const [out, size] of sizes) {
    await sharp(iconSvg).resize(size, size).png().toFile(out);
    console.log('wrote', out);
  }

  // Horizontal lockup: mark + KidyToy text (simple for now - mark focused)
  // Create Logo-lockup as mark only for header use with text beside
  await sharp('public/images/logo-mark.png')
    .resize(256, 256)
    .png()
    .toFile('public/images/Logo-lockup.png');
  await sharp('public/images/logo-mark.png')
    .resize(256, 256)
    .png()
    .toFile('public/images/Logo.png');

  console.log('Concept 3 logo build complete');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
