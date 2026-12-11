import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const BUILD_DIR = path.resolve(process.cwd(), 'build');
fs.mkdirSync(BUILD_DIR, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

function renderBrandPNG(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.42;
  const innerR = outerR * 0.78;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const hexDist = Math.max(ax * 0.866025 + ay * 0.5, ay);
      const cornerDist = Math.max(ax - size * 0.34, ay - size * 0.34, 0);
      const roundedBox =
        ax <= size * 0.48 && ay <= size * 0.48 && Math.hypot(cornerDist, 0) <= size * 0.14;

      const t = (x + y) / (2 * size);
      let r = 7 + Math.round(t * 8);
      let g = 9 + Math.round(t * 11);
      let b = 15 + Math.round(t * 22);
      let a = roundedBox || hexDist <= size * 0.46 ? 255 : 0;

      if (hexDist <= outerR && hexDist >= innerR) {
        a = 255;
        if (t < 0.48) {
          r = 56;
          g = 189;
          b = 248;
        } else if (t < 0.78) {
          r = 168;
          g = 85;
          b = 247;
        } else {
          r = 251;
          g = 191;
          b = 36;
        }
      } else if (hexDist < innerR) {
        a = 255;
        r = 14;
        g = 20;
        b = 36;
        const nx = dx / innerR;
        const ny = dy / innerR;
        const inB =
          nx > -0.48 &&
          nx < -0.05 &&
          Math.abs(ny) < 0.42 &&
          !(nx > -0.34 && nx < -0.17 && Math.abs(ny) > 0.08 && Math.abs(ny) < 0.28);
        const inG =
          nx > 0.05 &&
          nx < 0.48 &&
          Math.abs(ny) < 0.42 &&
          !(nx > 0.18 && nx < 0.38 && ny > -0.26 && ny < 0.0) &&
          !(nx > 0.18 && nx < 0.34 && ny >= 0.0 && ny < 0.26 && nx < 0.28);
        if (inB) {
          r = 226;
          g = 232;
          b = 240;
        } else if (inG) {
          r = 56;
          g = 189;
          b = 248;
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildMultiResICO(pngBuffersWithSize) {
  const count = pngBuffersWithSize.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  let offset = 6 + count * 16;

  for (const { size, buf } of pngBuffersWithSize) {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size; // width
    entry[1] = size >= 256 ? 0 : size; // height
    entry[2] = 0; // palette
    entry[3] = 0; // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += buf.length;
  }

  return Buffer.concat([
    header,
    ...dirEntries,
    ...pngBuffersWithSize.map((p) => p.buf),
  ]);
}

const sizes = [16, 32, 48, 64, 128, 256];
const frames = sizes.map((size) => ({ size, buf: renderBrandPNG(size) }));
const icoBuffer = buildMultiResICO(frames);
const icon512 = renderBrandPNG(512);

fs.writeFileSync(path.join(BUILD_DIR, 'icon.ico'), icoBuffer);
fs.writeFileSync(path.join(BUILD_DIR, 'icon.png'), icon512);
console.log('Generated build/icon.ico and build/icon.png');
