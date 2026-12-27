/*
 * Where the lines of the sand run. The lines are level curves of a smooth field that is constant on
 * every obstacle, as in still water flowing past stones, so they part before a thing, pass it and
 * close again without ever touching or crossing.
 */

export type Stone = { x: number; y: number; r: number; rings: number; seed: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Layout = {
  width: number;
  height: number;
  /** Distance between two grooves in CSS pixels. */
  pitch: number;
  stones: Stone[];
  /** Texts that lie on smooth sand. */
  calm: Rect[];
  /** Down to here the sand is smooth across the whole width. */
  top: number;
};

/** Three stones, a big one with a smaller neighbour and one alone, for wide and for tall screens. */
export function layStones(width: number, height: number): Pick<Layout, "stones" | "pitch"> {
  if (width >= 760 && width > height * 1.05) {
    const u = Math.min(width / 1440, height / 900);
    return {
      pitch: Math.max(10, 13 * u),
      stones: [
        { x: width * 0.735, y: height * 0.262, r: 92 * u, rings: 4, seed: 1.7 },
        { x: width * 0.868, y: height * 0.34, r: 42 * u, rings: 3, seed: 5.2 },
        { x: width * 0.655, y: height * 0.865, r: 33 * u, rings: 3, seed: 9.4 },
      ],
    };
  }
  const u = Math.min(width / 390, height / 844);
  return {
    pitch: Math.max(8.5, 9.5 * u),
    stones: [
      { x: width * 0.66, y: height * 0.235, r: 56 * u, rings: 4, seed: 1.7 },
      { x: width * 0.24, y: height * 0.315, r: 25 * u, rings: 3, seed: 5.2 },
      { x: width * 0.81, y: height * 0.435, r: 19 * u, rings: 3, seed: 9.4 },
    ],
  };
}

export type Grid = { data: Float32Array; width: number; height: number; cell: number };

/** Distance to the nearest zero in one row, by the lower envelope of parabolas. */
function row(f: Float32Array, n: number, out: Float32Array, v: Int32Array, z: Float32Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = 0;
    for (;;) {
      const p = v[k];
      s = (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p);
      if (s > z[k] || k === 0) break;
      k--;
    }
    if (s <= z[k]) s = z[k];
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    out[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

function distance(from: Float32Array, w: number, h: number) {
  const n = Math.max(w, h);
  const [f, d, v, z] = [
    new Float32Array(n),
    new Float32Array(n),
    new Int32Array(n),
    new Float32Array(n + 1),
  ];
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = from[y * w + x];
    row(f, h, d, v, z);
    for (let y = 0; y < h; y++) from[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = from[y * w + x];
    row(f, w, d, v, z);
    for (let x = 0; x < w; x++) from[y * w + x] = Math.sqrt(d[x]);
  }
  return from;
}

export type Word = { text: string; x: number; y: number };

/** Signed distance to the letters in CSS pixels, negative inside a stroke. */
export function letters(
  words: Word[],
  font: string,
  spacing: string,
  width: number,
  height: number,
): Grid {
  const scale = width * height > 1.6e6 ? 0.7 : 1;
  const [w, h] = [Math.ceil(width * scale), Math.ceil(height * scale)];
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const c = sheet.getContext("2d", { willReadFrequently: true });
  const [out, inside] = [new Float32Array(w * h), new Float32Array(w * h)];
  if (c) {
    c.scale(scale, scale);
    c.font = font;
    if ("letterSpacing" in c) c.letterSpacing = spacing;
    c.textBaseline = "alphabetic";
    for (const { text, x, y } of words) c.fillText(text, x, y);
    const pixels = c.getImageData(0, 0, w, h).data;
    for (let i = 0; i < w * h; i++) {
      // the grey edge pixels say how far into the pixel the outline runs
      const a = pixels[i * 4 + 3] / 255;
      out[i] = a >= 1 ? 0 : a <= 0 ? 1e10 : Math.max(0, 0.5 - a) ** 2;
      inside[i] = a <= 0 ? 0 : a >= 1 ? 1e10 : Math.max(0, a - 0.5) ** 2;
    }
  }
  distance(out, w, h);
  distance(inside, w, h);
  for (let i = 0; i < w * h; i++) out[i] = (out[i] - inside[i]) / scale;
  return { data: out, width: w, height: h, cell: 1 / scale };
}

const read = (g: Grid, x: number, y: number) =>
  g.data[
    Math.min(g.height - 1, Math.max(0, Math.round(y / g.cell - 0.5))) * g.width +
      Math.min(g.width - 1, Math.max(0, Math.round(x / g.cell - 0.5)))
  ];

const boxDistance = (r: Rect, x: number, y: number, round: number) => {
  const dx = Math.abs(x - r.x - r.w / 2) - r.w / 2 + round;
  const dy = Math.abs(y - r.y - r.h / 2) - r.h / 2 + round;
  return Math.hypot(Math.max(0, dx), Math.max(0, dy)) + Math.min(0, Math.max(dx, dy)) - round;
};

/**
 * Distance to the smooth sand under the texts, negative on it. Bays between letters narrower than
 * twice `bay` are filled, so that the lines pass a word and not each of its letters.
 */
export function quiet(layout: Layout, word: Grid, room: number, bay: number): Grid {
  const cell = 2;
  const [w, h] = [Math.ceil(layout.width / cell), Math.ceil(layout.height / cell)];
  const near = new Float32Array(w * h);
  const data = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const at = j * w + i;
      near[at] = read(word, (i + 0.5) * cell, (j + 0.5) * cell) - room;
      const into = (bay - near[at]) / cell;
      data[at] = into <= 0 ? 0 : into < 1 ? into * into : 1e10;
    }
  distance(data, w, h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const at = j * w + i;
      let d = near[at] >= bay ? near[at] : bay - data[at] * cell;
      for (const r of layout.calm)
        d = Math.min(d, boxDistance(r, (i + 0.5) * cell, (j + 0.5) * cell, r.h / 2));
      data[at] = d;
    }
  return { data, width: w, height: h, cell };
}

/** The field: equal to y far away, constant on each obstacle, harmonic in between. */
export function flow(layout: Layout, still: Grid): Grid {
  const { width, height, pitch, stones, calm, top } = layout;
  const cell = Math.max(3, Math.sqrt((width * height) / 90000));
  // a margin outside the picture lets the lines leave it without a kink
  const [w, h] = [Math.ceil(width / cell) + 1, Math.ceil(height / cell) + 1];
  const data = new Float32Array(w * h);
  const fixed = new Uint8Array(w * h);

  let [sum, count] = [0, 0];
  // every obstacle sits on a groove, so that rings and lines meet in one
  const snap = (y: number) => Math.round(y / pitch) * pitch;
  const inWord: number[] = [];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [x, y] = [i * cell, j * cell];
      const at = j * w + i;
      data[at] = Math.max(y, snap(top));
      if (j === 0 || j === h - 1 || y <= top) fixed[at] = 1;
      for (const s of stones)
        if (Math.hypot(x - s.x, y - s.y) <= s.r + s.rings * pitch) {
          data[at] = snap(s.y);
          fixed[at] = 1;
        }
      if (read(still, x, y) > 0) continue;
      const box = calm.find((r) => boxDistance(r, x, y, r.h / 2) <= 0);
      if (box) {
        data[at] = snap(box.y + box.h / 2);
        fixed[at] = 1;
      } else {
        inWord.push(at);
        sum += y;
        count++;
      }
    }
  for (const at of inWord) {
    data[at] = snap(sum / count);
    fixed[at] = 1;
  }

  // successive over-relaxation; the sides are free, so the lines leave the picture level
  const omega = 2 / (1 + Math.PI / Math.max(w, h));
  for (let turn = 0; turn < 420; turn++) {
    let most = 0;
    for (let j = 1; j < h - 1; j++)
      for (let i = 0; i < w; i++) {
        const at = j * w + i;
        if (fixed[at]) continue;
        const left = data[i ? at - 1 : at + 1];
        const right = data[i < w - 1 ? at + 1 : at - 1];
        const change = ((left + right + data[at - w] + data[at + w]) / 4 - data[at]) * omega;
        data[at] += change;
        if (change > most) most = change;
        else if (-change > most) most = -change;
      }
    if (most < 0.004) break;
  }
  return { data, width: w, height: h, cell };
}

/** Moves a point out of the way of the stones; points far off stay where they are. */
export function aside(stones: Stone[], x: number, y: number, gap = 4): [number, number] {
  let [px, py] = [x, y];
  for (const s of stones) {
    const [dx, dy] = [px - s.x, py - s.y];
    const r = Math.max(0.001, Math.hypot(dx, dy));
    const a = s.r * 1.04 + gap;
    // the push dies away between two and five radii
    const far = Math.min(1, Math.max(0, (r / a - 2) / 3));
    if (far === 1) continue;
    const to = r + ((r ** 2.6 + a ** 2.6) ** (1 / 2.6) - r) * (1 - far * far * (3 - 2 * far));
    px = s.x + (dx / r) * to;
    py = s.y + (dy / r) * to;
  }
  return [px, py];
}
