import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// Simple CRC32 implementation for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);

  return Buffer.concat([lenBuf, combined, crcBuf]);
}

function generatePng(width, height, isMaskable = false) {
  // RGBA buffer: 4 bytes per pixel + 1 filter byte per row
  const rowStride = width * 4 + 1;
  const rawData = Buffer.alloc(rowStride * height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = width * (isMaskable ? 0.32 : 0.40);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowStride;
    rawData[rowOffset] = 0; // Filter byte: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Background color: Deep charcoal/slate #090e1a
      let r = 9, g = 14, b = 26, a = 255;

      // Outer glow circle
      if (dist < radius * 1.25) {
        const glowFactor = Math.max(0, 1 - dist / (radius * 1.25));
        r = Math.min(255, Math.round(r + 16 * glowFactor * 0.4));
        g = Math.min(255, Math.round(g + 185 * glowFactor * 0.4));
        b = Math.min(255, Math.round(b + 129 * glowFactor * 0.4));
      }

      // Rounded shield / emblem ring
      const innerRadius = radius * 0.88;
      if (dist <= radius && dist >= innerRadius) {
        // Emerald border #10b981
        r = 16;
        g = 185;
        b = 129;
      } else if (dist < innerRadius) {
        // Dark emblem center #0d1527
        r = 13;
        g = 21;
        b = 39;

        // Draw central flame/pulse dumbbell shape
        // Center vertical core: flame shape
        const nx = dx / radius;
        const ny = dy / radius;

        // Stylized flame: tear drop shape
        const inFlame = (nx * nx * 1.8 + (ny + 0.15) * (ny + 0.15) < 0.25) && (ny > -0.6);
        const inBar = Math.abs(ny) < 0.12 && Math.abs(nx) < 0.45;
        const inPlateLeft = Math.abs(nx + 0.38) < 0.08 && Math.abs(ny) < 0.32;
        const inPlateRight = Math.abs(nx - 0.38) < 0.08 && Math.abs(ny) < 0.32;

        if (inFlame || inBar || inPlateLeft || inPlateRight) {
          // Vibrant emerald to teal gradient
          const grad = (ny + 0.5);
          r = Math.round(16 + grad * 20);
          g = Math.round(185 + grad * 50);
          b = Math.round(129 + grad * 60);
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  // PNG Signature
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR Chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // 8-bit depth
  ihdrData.writeUInt8(6, 9); // Color type: RGBA
  ihdrData.writeUInt8(0, 10); // Compression method
  ihdrData.writeUInt8(0, 11); // Filter method
  ihdrData.writeUInt8(0, 12); // Interlace method

  const ihdrChunk = createChunk('IHDR', ihdrData);

  // IDAT Chunk (zlib compressed)
  const compressedData = zlib.deflateSync(rawData, { level: 9 });
  const idatChunk = createChunk('IDAT', compressedData);

  // IEND Chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([pngSignature, ihdrChunk, idatChunk, iendChunk]);
}

const iconsDir = path.resolve('public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate icons
const sizes = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-192.png', size: 192, maskable: true },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: false },
  { file: 'favicon-32x32.png', size: 32, maskable: false },
  { file: 'favicon-16x16.png', size: 16, maskable: false }
];

for (const target of sizes) {
  const buf = generatePng(target.size, target.size, target.maskable);
  const outPath = path.join(iconsDir, target.file);
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${target.file} (${target.size}x${target.size})`);
}

// Copy apple-touch-icon to root public as well for iOS Safari defaults
fs.writeFileSync(path.resolve('public', 'apple-touch-icon.png'), generatePng(180, 180, false));
fs.writeFileSync(path.resolve('public', 'favicon.png'), generatePng(64, 64, false));

// SVG Vector Icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="50%" stop-color="#14b8a6" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
    <radialGradient id="bg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#131d32" />
      <stop offset="100%" stop-color="#070b14" />
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="128" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="210" stroke="url(#glow)" stroke-width="12" fill="none" opacity="0.6" />
  <circle cx="256" cy="256" r="185" fill="#0d1527" stroke="#1e293b" stroke-width="4" />
  
  <!-- Stylized Flame & Dumbbell Emblem -->
  <path d="M256 120 C285 180 340 230 340 290 C340 345 302 385 256 385 C210 385 172 345 172 290 C172 230 227 180 256 120 Z" fill="url(#glow)"/>
  <path d="M256 220 C270 250 295 275 295 305 C295 330 278 350 256 350 C234 350 217 330 217 305 C217 275 242 250 256 220 Z" fill="#0d1527"/>
  
  <!-- Dumbbell Crossbar -->
  <rect x="130" y="244" width="252" height="24" rx="8" fill="url(#glow)" opacity="0.95" />
  <rect x="110" y="210" width="30" height="92" rx="10" fill="url(#glow)" />
  <rect x="80" y="225" width="22" height="62" rx="8" fill="url(#glow)" opacity="0.8" />
  <rect x="372" y="210" width="30" height="92" rx="10" fill="url(#glow)" />
  <rect x="410" y="225" width="22" height="62" rx="8" fill="url(#glow)" opacity="0.8" />
</svg>`;

fs.writeFileSync(path.resolve('public', 'icons', 'icon.svg'), svgContent);
fs.writeFileSync(path.resolve('public', 'favicon.svg'), svgContent);
console.log('Generated vector SVG icons');
