/*
 * Turns the headline into dough. The letters are read from the page where the browser has set them,
 * so kerning and line breaks stay as they are. For each point we keep how far it is from the edge
 * and how high a skin would stand there if the letter were blown up from below.
 */

/** Page pixels for one cell. */
export const CELL = 2;

export type Shape = { w: number; h: number; data: Float32Array; size: number };

/** Squared distances along one line (Felzenszwalb and Huttenlocher). */
function sweep(f: Float32Array, n: number, d: Float32Array, v: Int32Array, z: Float32Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

function distances(grid: Float32Array, w: number, h: number) {
  const n = Math.max(w, h);
  const [f, d, z] = [new Float32Array(n), new Float32Array(n), new Float32Array(n + 1)];
  const v = new Int32Array(n);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    sweep(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    sweep(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]);
  }
  return grid;
}

/** Distance to the edge in cells, inside positive. `value` runs from 0 to 1. */
function edge(value: (i: number) => number, w: number, h: number) {
  const out = new Float32Array(w * h);
  const inn = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = value(i);
    out[i] = a >= 1 ? 0 : a <= 0 ? 1e10 : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a >= 1 ? 1e10 : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  distances(out, w, h);
  distances(inn, w, h);
  for (let i = 0; i < w * h; i++) out[i] = inn[i] - out[i];
  return out;
}

/** Three box blurs in a row are as good as a round one. */
function blur(grid: Float32Array, w: number, h: number, r: number) {
  let from: Float32Array = grid;
  let to: Float32Array = new Float32Array(w * h);
  for (let pass = 0; pass < 6; pass++) {
    const [n, m, a, b] = pass % 2 ? [w, h, w, 1] : [h, w, 1, w];
    for (let line = 0; line < n; line++) {
      const at = (k: number) => from[line * b + Math.max(0, Math.min(m - 1, k)) * a];
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += at(k);
      for (let k = 0; k < m; k++) {
        to[line * b + k * a] = sum / (2 * r + 1);
        sum += at(k + r + 1) - at(k - r);
      }
    }
    [from, to] = [to, from];
  }
  return from;
}

export function readShape(stage: HTMLElement, title: HTMLElement): Shape {
  const all = stage.getBoundingClientRect();
  const w = Math.ceil(all.width / CELL);
  const h = Math.ceil(all.height / CELL);
  const style = getComputedStyle(title);
  const size = Number.parseFloat(style.fontSize);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  c.scale(1 / CELL, 1 / CELL);
  c.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  c.textBaseline = "alphabetic";
  const m = c.measureText("H");
  const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      // The box of a letter is as tall as the font, whatever the line height is.
      const base =
        r.top -
        all.top +
        (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 +
        m.fontBoundingBoxAscent;
      c.fillText(text[i].toUpperCase(), r.left - all.left, base);
    }
  }
  const pixels = c.getImageData(0, 0, w, h).data;
  // A blur rounds every corner like a hand would. Close to the edge its slope gives a clean
  // distance, further away the exact one takes over.
  const soft = blur(
    Float32Array.from({ length: w * h }, (_, i) => pixels[i * 4 + 3] / 255),
    w,
    h,
    Math.max(1, Math.round((size * 0.017) / CELL)),
  );
  const near = new Float32Array(w * h).fill(-50);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const rise = Math.hypot(soft[i + 1] - soft[i - 1], soft[i + w] - soft[i - w]) / 2;
      near[i] = (soft[i] - 0.5) / Math.max(rise, 0.02);
    }
  const far = blur(
    edge((i) => Math.max(0, Math.min(1, near[i] + 0.5)), w, h),
    w,
    h,
    1,
  );
  const fat = (size * 0.008) / CELL;
  for (let i = 0; i < far.length; i++) {
    const t = Math.max(0, Math.min(1, (Math.abs(far[i]) - 1.2) / 2.2));
    far[i] = near[i] + (far[i] - near[i]) * t * t * (3 - 2 * t) + fat;
  }

  // A skin under even pressure from below, solved by over-relaxation.
  const skin = new Float32Array(w * h);
  for (let turn = 0; turn < 70; turn++)
    for (let y = 1; y < h - 1; y++) {
      const down = turn % 2 ? h - 1 - y : y;
      for (let x = 1; x < w - 1; x++) {
        const i = down * w + x;
        if (far[i] <= 0) continue;
        const goal = (skin[i - 1] + skin[i + 1] + skin[i - w] + skin[i + w] + 1) / 4;
        skin[i] += (goal - skin[i]) * 1.82;
      }
    }
  const full = (size * 0.075) / CELL;
  const data = new Float32Array(w * h * 2);
  for (let i = 0; i < w * h; i++) {
    data[i * 2] = far[i] * CELL;
    data[i * 2 + 1] = Math.sqrt(Math.max(0, skin[i]) * 2) / full;
  }
  return { w, h, data, size };
}
