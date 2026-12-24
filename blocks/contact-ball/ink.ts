/* The headline as something solid: every letter keeps its own bitmap, so a ball can touch it. */

export type Glyph = {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: Uint8ClampedArray;
  /** How far it is pushed down, and leaning, with their speeds. */
  dy: number;
  vy: number;
  lean: number;
  vl: number;
};

export type Perch = { x: number; y: number; glyph: Glyph };
export type Touch = { nx: number; ny: number; deep: number; glyph: Glyph };

const RING = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
});

/** Reads the letters where they stand now, in the coordinates of `base`. */
export function readGlyphs(letters: HTMLElement[], base: DOMRect): Glyph[] {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) return [];
  return letters.map((el) => {
    el.style.transform = "";
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    // Round letters and serifs may reach past the box, so leave room around it.
    const pad = Math.ceil(Number.parseFloat(style.fontSize) * 0.12);
    const w = Math.ceil(box.width) + pad * 2;
    const h = Math.ceil(box.height) + pad * 2;
    canvas.width = w;
    canvas.height = h;
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = pen.measureText(el.textContent ?? "");
    const line = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    pen.fillText(
      el.textContent ?? "",
      pad,
      pad + (box.height - line) / 2 + m.fontBoundingBoxAscent,
    );
    const data = pen.getImageData(0, 0, w, h).data;
    const alpha = new Uint8ClampedArray(w * h);
    for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
    return {
      el,
      x: box.left - base.left - pad,
      y: box.top - base.top - pad,
      w,
      h,
      alpha,
      dy: 0,
      vy: 0,
      lean: 0,
      vl: 0,
    };
  });
}

/** Where a ball of radius r at (x, y) meets ink, and which way it is pushed out. */
export function touch(glyphs: Glyph[], x: number, y: number, r: number): Touch | undefined {
  let nx = 0;
  let ny = 0;
  let near = r;
  let hit: Glyph | undefined;
  for (const g of glyphs) {
    const lx = x - g.x;
    const ly = y - g.y - g.dy;
    if (lx < -r || ly < -r || lx > g.w + r || ly > g.h + r) continue;
    for (const f of [1, 0.86, 0.68, 0.45])
      for (const [cx, cy] of RING) {
        const px = Math.round(lx + cx * r * f);
        const py = Math.round(ly + cy * r * f);
        if (px < 0 || py < 0 || px >= g.w || py >= g.h || g.alpha[py * g.w + px] < 128) continue;
        nx -= cx;
        ny -= cy;
        if (r * f <= near) {
          near = r * f;
          hit = g;
        }
      }
  }
  const len = Math.hypot(nx, ny);
  if (!hit || len < 0.01) return;
  return { nx: nx / len, ny: ny / len, deep: r - near, glyph: hit };
}

/** The place on every letter where a ball can lie with free air above it. */
export function findPerches(glyphs: Glyph[], r: number): Perch[] {
  const list: Perch[] = [];
  for (const g of glyphs) {
    let best: Perch | undefined;
    let top = Number.NEGATIVE_INFINITY;
    for (let i = 2; i <= 14; i++) {
      const x = g.x + (g.w * i) / 16;
      let y = g.y - r;
      if (touch(glyphs, x, y - r * 1.2, r) || touch(glyphs, x, y, r)) continue;
      while (y < g.y + g.h * 0.75 && !touch(glyphs, x, y, r)) y += 2;
      const under = touch(glyphs, x, y, r);
      if (!under || under.glyph !== g || under.ny > -0.9) continue;
      // Deeper is steadier, and the middle is safer than the edge.
      const worth = y - Math.abs(i - 8) * r * 0.16;
      if (worth > top) {
        top = worth;
        best = { x, y: y - 1, glyph: g };
      }
    }
    if (best) list.push(best);
  }
  return list;
}
