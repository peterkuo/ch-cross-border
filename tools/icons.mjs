// Custom minimalist Swiss Cross + Cross-Border Threshold icon for ch-cross-border (#f5f3ec on #2f5746).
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

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.042;
  const dotR = n * 0.06;
  // Swiss cross centered at (0.38n, 0.42n)
  const cx = n * 0.38;
  const cy = n * 0.42;
  const armLen = n * 0.16;
  const armHalfW = n * 0.055;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      const inH = Math.abs(u - cx) <= armLen && Math.abs(v - cy) <= armHalfW;
      const inV = Math.abs(u - cx) <= armHalfW && Math.abs(v - cy) <= armLen;
      const inCross = inH || inV;
      // Diagonal border threshold line + commuter arrow track on right/bottom
      const dBorder = distToSegment(u, v, n * 0.66, n * 0.18, n * 0.66, n * 0.82);
      const dTrack = distToSegment(u, v, n * 0.22, n * 0.76, n * 0.82, n * 0.76);
      const dDot = Math.hypot(u - n * 0.66, v - n * 0.76);
      const isLine = dBorder < stroke * 0.75 || dTrack < stroke * 0.85;
      const isDot = dDot < dotR;
      const color = isDot ? 0xd9a441 : (inCross || isLine) ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
