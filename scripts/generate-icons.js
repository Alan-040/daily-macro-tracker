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

      // Background color: Deep Emerald Green #123C32
      let r = 18, g = 60, b = 50, a = 255;

      // Subtle lime outer halo
      if (dist < radius * 1.25) {
        const glowFactor = Math.max(0, 1 - dist / (radius * 1.25));
        r = Math.min(255, Math.round(r + 180 * glowFactor * 0.18));
        g = Math.min(255, Math.round(g + 195 * glowFactor * 0.18));
        b = Math.min(255, Math.round(b + 27 * glowFactor * 0.18));
      }

      // Rounded shield / emblem ring (#C6FF4D)
      const innerRadius = radius * 0.88;
      if (dist <= radius && dist >= innerRadius) {
        r = 198;
        g = 255;
        b = 77;
      } else if (dist < innerRadius) {
        // Dark emerald center #123C32
        r = 18;
        g = 60;
        b = 50;

        // Draw central flame/pulse dumbbell shape
        const nx = dx / radius;
        const ny = dy / radius;

        const inFlame = (nx * nx * 1.8 + (ny + 0.15) * (ny + 0.15) < 0.25) && (ny > -0.6);
        const inBar = Math.abs(ny) < 0.12 && Math.abs(nx) < 0.45;
        const inPlateLeft = Math.abs(nx + 0.38) < 0.08 && Math.abs(ny) < 0.32;
        const inPlateRight = Math.abs(nx - 0.38) < 0.08 && Math.abs(ny) < 0.32;

        if (inFlame || inBar || inPlateLeft || inPlateRight) {
          // Electric Lime #C6FF4D emblem
          r = 198;
          g = 255;
          b = 77;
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
  <rect width="512" height="512" rx="128" fill="#123C32"/>
  <circle cx="256" cy="256" r="210" stroke="#C6FF4D" stroke-width="12" fill="none" opacity="0.75" />
  <circle cx="256" cy="256" r="185" fill="#123C32" stroke="#F5F7F2" stroke-opacity="0.2" stroke-width="4" />
  
  <!-- Stylized Flame & Dumbbell Emblem -->
  <path d="M256 120 C285 180 340 230 340 290 C340 345 302 385 256 385 C210 385 172 345 172 290 C172 230 227 180 256 120 Z" fill="#C6FF4D"/>
  <path d="M256 220 C270 250 295 275 295 305 C295 330 278 350 256 350 C234 350 217 330 217 305 C217 275 242 250 256 220 Z" fill="#123C32"/>
  
  <!-- Dumbbell Crossbar -->
  <rect x="130" y="244" width="252" height="24" rx="8" fill="#F5F7F2" opacity="0.95" />
  <rect x="110" y="210" width="30" height="92" rx="10" fill="#F5F7F2" />
  <rect x="80" y="225" width="22" height="62" rx="8" fill="#C6FF4D" />
  <rect x="372" y="210" width="30" height="92" rx="10" fill="#F5F7F2" />
  <rect x="410" y="225" width="22" height="62" rx="8" fill="#C6FF4D" />
</svg>`;

fs.writeFileSync(path.resolve('public', 'icons', 'icon.svg'), svgContent);
fs.writeFileSync(path.resolve('public', 'favicon.svg'), svgContent);
console.log('Generated vector SVG icons');
