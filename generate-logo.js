const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');

const BG = [0x14, 0x14, 0x16];
const RED = [255, 51, 68];

function generateLogo(size) {
  const png = new PNG({ width: size, height: size });
  const d = png.data;

  // Rounded corner radius
  const cornerR = size * 0.18;

  // Triangle vertices — smaller, centered, with more padding
  const pad = size * 0.22;
  const top = { x: size * 0.5, y: pad };
  const bl = { x: pad, y: size - pad };
  const br = { x: size - pad, y: size - pad };
  const tri = [top, bl, br];

  const glowR = size * 0.07;
  const strokeW = Math.max(1.5, size * 0.02);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = (py * size + px) * 4;

      // Rounded rectangle mask
      const rrDist = distToRoundedRect(px, py, size, size, cornerR);
      const insideRR = rrDist <= 0;

      if (!insideRR) {
        // Outside rounded rect — transparent
        d[idx] = 0; d[idx+1] = 0; d[idx+2] = 0; d[idx+3] = 0;
        continue;
      }

      const edgeDist = distToTriangleEdges(px, py, tri);
      const inside = insideTriangle(px, py, tri);

      let r = BG[0], g = BG[1], b = BG[2];

      // Glow outside triangle
      if (edgeDist < glowR && !inside) {
        const t = 1 - edgeDist / glowR;
        const intensity = t * t * 0.5;
        r = Math.round(r + RED[0] * intensity);
        g = Math.round(g + RED[1] * intensity);
        b = Math.round(b + RED[2] * intensity);
      }

      // Fill inside triangle
      if (inside) {
        const fillA = 0.10;
        r = Math.round(r + RED[0] * fillA);
        g = Math.round(g + RED[1] * fillA);
        b = Math.round(b + RED[2] * fillA);
      }

      // Stroke on edges
      if (edgeDist < strokeW) {
        const t = 1 - edgeDist / strokeW;
        const a = t * t;
        r = Math.round(r + (RED[0] - r) * a);
        g = Math.round(g + (RED[1] - g) * a);
        b = Math.round(b + (RED[2] - b) * a);
      }

      // Inner glow near edges
      if (inside && edgeDist < glowR * 0.6) {
        const t = 1 - edgeDist / (glowR * 0.6);
        const intensity = t * t * 0.12;
        r = Math.round(Math.min(255, r + RED[0] * intensity));
        g = Math.round(Math.min(255, g + RED[1] * intensity));
        b = Math.round(Math.min(255, b + RED[2] * intensity));
      }

      // Soft edge AA for rounded rect boundary
      const rrAlpha = Math.min(1, Math.max(0, -rrDist + 1));
      d[idx]     = clamp(r * rrAlpha);
      d[idx + 1] = clamp(g * rrAlpha);
      d[idx + 2] = clamp(b * rrAlpha);
      d[idx + 3] = Math.round(255 * rrAlpha);
    }
  }
  return png;
}

function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }

// Distance to rounded rectangle (negative = inside)
function distToRoundedRect(px, py, w, h, r) {
  const dqx = Math.max(0, Math.abs(px - w/2) - (w/2 - r));
  const dqy = Math.max(0, Math.abs(py - h/2) - (h/2 - r));
  return Math.hypot(dqx, dqy) - r;
}

// Distance to nearest triangle edge
function distToTriangleEdges(px, py, tri) {
  let minD = Infinity;
  for (let i = 0; i < 3; i++) {
    const a = tri[i], b = tri[(i + 1) % 3];
    const dx = b.x - a.x, dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    let t = lenSq === 0 ? 0 : ((px - a.x) * dx + (py - a.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const cx = a.x + t * dx, cy = a.y + t * dy;
    const d = Math.hypot(px - cx, py - cy);
    if (d < minD) minD = d;
  }
  return minD;
}

// Point-in-triangle via cross products
function insideTriangle(px, py, tri) {
  const [a, b, c] = tri;
  const d1 = sign(px, py, a.x, a.y, b.x, b.y);
  const d2 = sign(px, py, b.x, b.y, c.x, c.y);
  const d3 = sign(px, py, c.x, c.y, a.x, a.y);
  const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
  const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
  return !(hasNeg && hasPos);
}

function sign(x1, y1, x2, y2, x3, y3) {
  return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
}

// --- ICO converter ---
function pngToIco(pngBuffers) {
  const n = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(n, 4);

  const dir = Buffer.alloc(n * 16);
  let offset = 6 + n * 16;

  for (let i = 0; i < n; i++) {
    const buf = pngBuffers[i];
    const off = i * 16;
    dir.writeUInt8(buf.w < 256 ? buf.w : 0, off);
    dir.writeUInt8(buf.h < 256 ? buf.h : 0, off + 1);
    dir.writeUInt8(0, off + 2);
    dir.writeUInt8(0, off + 3);
    dir.writeUInt16LE(1, off + 4);
    dir.writeUInt16LE(32, off + 6);
    dir.writeUInt32LE(buf.data.length, off + 8);
    dir.writeUInt32LE(offset, off + 12);
    offset += buf.data.length;
  }

  return Buffer.concat([header, dir, ...pngBuffers.map(b => b.data)]);
}

// --- Main ---
const sizes = [16, 32, 48, 64, 128, 256, 512, 1024];
const out = path.join(__dirname, 'assets');
if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });

console.log('Generating AeroNote logo...');
const icoParts = [];

for (const s of sizes) {
  const png = generateLogo(s);
  const buf = PNG.sync.write(png);
  fs.writeFileSync(path.join(out, `logo-${s}x${s}.png`), buf);
  console.log(`  logo-${s}x${s}.png`);
  if (s <= 256) icoParts.push({ w: s, h: s, data: buf });
}

fs.writeFileSync(path.join(out, 'icon.ico'), pngToIco(icoParts));
console.log('  icon.ico');

// SVG version — rounded rect + smaller triangle with glow
const svg = `<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="256" height="256" rx="46" fill="#141416"/>
  <polygon points="128,48 48,208 208,208" fill="rgba(255,51,68,0.10)" filter="url(#glow)"/>
  <polygon points="128,48 48,208 208,208" fill="none" stroke="#ff3344" stroke-width="4.5" stroke-linejoin="round" filter="url(#glow)"/>
</svg>`;
fs.writeFileSync(path.join(out, 'icon.svg'), svg);
console.log('  icon.svg');
console.log('Done!');
