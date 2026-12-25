/** Turns the letters on the page into a bed of moss: where each blade stands, how it leans, how much light it gets. */

export type Bed = {
  blades: Float32Array;
  count: number;
  /** 0 outside the letters, 1 on top of the pillow. */
  depth: (x: number, y: number) => number;
};

/** Fixed pseudo random numbers, so the same size always grows the same moss. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Distance to the edge for every pixel inside the mask (two chamfer passes). */
function distances(mask: Uint8ClampedArray, w: number, h: number) {
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = mask[i * 4 + 3] > 127 ? 1e4 : 0;
  const pass = (from: number, to: number, step: number) => {
    for (let y = from; y !== to; y += step)
      for (let k = 0; k < w; k++) {
        const x = step > 0 ? k : w - 1 - k;
        const i = y * w + x;
        if (!d[i]) continue;
        const up = y - step;
        const left = x - step;
        const right = x + step;
        const okUp = up >= 0 && up < h;
        if (left >= 0 && left < w) d[i] = Math.min(d[i], d[i - step] + 1);
        if (okUp) {
          d[i] = Math.min(d[i], d[up * w + x] + 1);
          if (left >= 0 && left < w) d[i] = Math.min(d[i], d[up * w + left] + Math.SQRT2);
          if (right >= 0 && right < w) d[i] = Math.min(d[i], d[up * w + right] + Math.SQRT2);
        }
      }
  };
  pass(0, h, 1);
  pass(h - 1, -1, -1);
  return d;
}

export function growBed(
  mask: CanvasRenderingContext2D,
  scale: number,
  width: number,
  height: number,
  letter: number,
): Bed {
  const w = mask.canvas.width;
  const h = mask.canvas.height;
  const dist = distances(mask.getImageData(0, 0, w, h).data, w, h);
  const round = letter * 0.105 * scale;
  const at = (x: number, y: number) => {
    const i = Math.round(x * scale);
    const j = Math.round(y * scale);
    return i < 0 || j < 0 || i >= w || j >= h ? 0 : dist[j * w + i];
  };
  const dome = (x: number, y: number) => {
    const e = Math.min(at(x, y) / round, 1);
    return Math.sqrt(1 - (1 - e) * (1 - e));
  };

  const rand = seeded(7);
  const unit = letter / 368; // 1 at the main desktop size
  const cushion = 62 * unit;
  const gap = Math.max(1.5, 2 * Math.sqrt(unit));
  const cols = Math.ceil(width / cushion) + 2;
  const rows = Math.ceil(height / cushion) + 2;
  const seeds = new Float32Array(cols * rows * 3);
  for (let i = 0; i < cols * rows; i++) {
    seeds[i * 3] = ((i % cols) - 1 + 0.1 + rand() * 0.8) * cushion;
    seeds[i * 3 + 1] = (Math.floor(i / cols) - 1 + 0.1 + rand() * 0.8) * cushion;
    seeds[i * 3 + 2] = rand();
  }

  const rowsOut: number[] = [];
  const e = 3 * unit + 1;
  for (let gy = 0; gy < height; gy += gap)
    for (let gx = 0; gx < width; gx += gap) {
      const x = gx + (rand() - 0.5) * gap * 1.6;
      const y = gy + (rand() - 0.5) * gap * 1.6;
      if (at(x, y) < 0.8) continue;
      // Nearest cushion: moss grows in small round pillows.
      const cx = Math.floor(x / cushion) + 1;
      const cy = Math.floor(y / cushion) + 1;
      let best = 1e9;
      let second = 1e9;
      let bi = 0;
      for (let j = Math.max(0, cy - 1); j <= Math.min(rows - 1, cy + 1); j++)
        for (let i = Math.max(0, cx - 1); i <= Math.min(cols - 1, cx + 1); i++) {
          const k = (j * cols + i) * 3;
          const q = (seeds[k] - x) ** 2 + (seeds[k + 1] - y) ** 2;
          if (q < best) {
            second = best;
            best = q;
            bi = k;
          } else if (q < second) second = q;
        }
      const ox = (x - seeds[bi]) / cushion;
      const oy = (y - seeds[bi + 1]) / cushion;
      const seam = Math.min((Math.sqrt(second) - Math.sqrt(best)) / (cushion * 0.42), 1);
      const pillow = Math.sqrt(1 - (1 - seam) * (1 - seam));
      const top = dome(x, y);
      // Slope of the letter, so blades at the rim lean out over it.
      const sx = (dome(x - e, y) - dome(x + e, y)) / (2 * e);
      const sy = (dome(x, y - e) - dome(x, y + e)) / (2 * e);
      const nx = sx * 20 * unit + ox * 1.25;
      const ny = sy * 20 * unit + oy * 1.25;
      const light = -(nx * 0.55 + ny * 0.83);
      const lean = 0.5 + rand() * 0.35;
      const turn = (rand() - 0.5) * 0.9;
      const lx = nx * 0.62 + turn * 0.7;
      const ly = ny * 0.62 - 0.42 + (rand() - 0.5) * 0.5;
      const m = Math.hypot(lx, ly) || 1;
      const cap = Math.min(m, 1.05) / m;
      const shade = 0.2 + 0.36 * pillow + 0.16 * top + light * 0.42 + (seeds[bi + 2] - 0.5) * 0.2;
      rowsOut.push(
        x,
        y,
        (9.5 + rand() * 7) * unit * (0.62 + 0.38 * pillow) + 2,
        Math.max(0.55, (0.85 + rand() * 0.45) * Math.sqrt(unit)),
        lx * cap * (0.6 + lean * 0.5),
        ly * cap * (0.6 + lean * 0.5),
        rand(),
        Math.max(0.02, Math.min(1.1, shade + (rand() - 0.5) * 0.16)),
      );
    }
  return { blades: new Float32Array(rowsOut), count: rowsOut.length / 8, depth: dome };
}
