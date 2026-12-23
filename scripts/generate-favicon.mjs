#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const root = process.cwd();
const publicDir = path.join(root, 'public');
const src = path.join(root, 'scripts', 'favicon', 'source.png');

if (!fs.existsSync(src)) {
  console.error('Source icon not found at scripts/favicon/source.png');
  process.exit(1);
}

const outPng = async (size, filename) => {
  const outPath = path.join(publicDir, filename);
  await sharp(src).resize(size, size, { fit: 'cover' }).png().toFile(outPath);
  console.log('Wrote', outPath);
};

// An ICO file is a header, a 16-byte entry per image, then the PNG data itself.
const packIco = (images) => {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + i * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });

  return Buffer.concat([header, ...images.map(({ data }) => data)]);
};

const run = async () => {
  try {
    // Common web icon sizes
    await outPng(16, 'favicon-16x16.png');
    await outPng(32, 'favicon-32x32.png');
    await outPng(48, 'favicon-48x48.png');
    await outPng(180, 'apple-touch-icon.png');
    await outPng(192, 'android-chrome-192x192.png');
    await outPng(512, 'android-chrome-512x512.png');

    // Generate ICO from 16/32/48 PNGs using buffers
    const images = [16, 32, 48].map((size) => ({
      size,
      data: fs.readFileSync(path.join(publicDir, `favicon-${size}x${size}.png`)),
    }));

    const buf = packIco(images);
    fs.writeFileSync(path.join(publicDir, 'favicon.ico'), buf);
    console.log('Wrote', path.join(publicDir, 'favicon.ico'));
    console.log('All icons generated successfully.');
  } catch (err) {
    console.error('Failed to generate icons:', err);
    process.exit(1);
  }
};

run();
