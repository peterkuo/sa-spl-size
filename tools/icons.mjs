// Minimalist isometric parcel wireframe icon for Saudi Post SPL Size & Rate.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

const EDGES = [
  [0.50, 0.20, 0.80, 0.35],
  [0.80, 0.35, 0.50, 0.50],
  [0.50, 0.50, 0.20, 0.35],
  [0.20, 0.35, 0.50, 0.20],
  [0.20, 0.35, 0.20, 0.67],
  [0.50, 0.50, 0.50, 0.82],
  [0.80, 0.35, 0.80, 0.67],
  [0.20, 0.67, 0.50, 0.82],
  [0.50, 0.82, 0.80, 0.67],
  [0.35, 0.275, 0.65, 0.425]
];

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.028;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = (x + 0.5) / n;
      const py = (y + 0.5) / n;
      let minDist = Infinity;
      for (const [ax, ay, bx, by] of EDGES) {
        const d = distToSegment(px, py, ax, ay, bx, by) * n;
        if (d < minDist) minDist = d;
      }
      const ink = minDist <= stroke;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x1b4d3e, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
