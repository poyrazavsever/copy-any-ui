/* The inlay, painted once on a canvas: diamonds that run on from panel to panel, each made of
   small pieces of wood with their own grain. Colours come from the custom properties of the block. */

import { SHEET, spots } from "./mesh";

const noise = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Ink = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function grain(
  c: Ink,
  x: number,
  y: number,
  w: number,
  h: number,
  lean: number,
  seed: number,
  dark: string,
  lines = 26,
) {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(lean);
  const r = Math.hypot(w, h) / 2;
  c.strokeStyle = dark;
  for (let i = 0; i < lines; i++) {
    const v = -r + (2 * r * (i + noise(seed, i))) / lines;
    const bow = (noise(i, seed) - 0.5) * r * 0.2;
    c.globalAlpha = 0.05 + noise(seed + 3, i) * 0.16;
    c.lineWidth = 0.6 + noise(seed + 5, i) * 2;
    c.beginPath();
    c.moveTo(-r, v);
    c.bezierCurveTo(-r / 3, v + bow, r / 3, v - bow, r, v + bow * 0.4);
    c.stroke();
  }
  c.restore();
}

export function paintSheet(style: CSSStyleDeclaration) {
  const canvas = document.createElement("canvas");
  canvas.width = SHEET;
  canvas.height = SHEET;
  const c = canvas.getContext("2d") as CanvasRenderingContext2D;
  const v = (n: string) => style.getPropertyValue(n).trim();
  const birch = v("--sec-birch");
  const sea = v("--sec-sea");
  const coral = v("--sec-coral");
  const night = v("--sec-night");
  const brown = v("--sec-grain");

  /* Which colour each ring of the diamond has, from the middle outwards. */
  const rings = [
    coral,
    birch,
    sea,
    sea,
    birch,
    night,
    birch,
    coral,
    coral,
    birch,
    sea,
    birch,
    night,
    birch,
    birch,
    coral,
  ];

  const face = (
    s: { x: number; y: number; w: number; h: number },
    across: number,
    down: number,
    seed: number,
  ) => {
    c.save();
    c.beginPath();
    c.rect(s.x - 6, s.y - 6, s.w + 12, s.h + 12);
    c.clip();
    c.fillStyle = birch;
    c.fillRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12);
    /* Pieces are slanted bricks: a column wide, one ring high, mirrored left and right, top and bottom. */
    const w = s.w / across;
    const h = s.h / down;
    const mx = s.x + s.w / 2;
    const my = s.y + s.h / 2;
    for (let col = 0; col < across / 2 + 1; col++)
      for (const left of [-1, 1])
        for (const up of [-1, 1])
          for (let row = -col - 1; row < down / 2 + 1; row++) {
            const ring = row + col;
            if (ring < 0) continue;
            const x0 = mx + left * col * w;
            const x1 = mx + left * (col + 1) * w;
            /* Along a ring the height falls by one brick a column, so rings close to diamonds. */
            const y0 = my + up * row * h;
            const ys = [y0 + up * h, y0, y0 - up * h, y0];
            c.save();
            c.beginPath();
            c.rect(s.x - 6, up < 0 ? s.y - 6 : my, s.w + 12, s.h / 2 + 6);
            c.clip();
            c.beginPath();
            c.moveTo(x0, ys[0]);
            c.lineTo(x0, ys[1]);
            c.lineTo(x1, ys[2]);
            c.lineTo(x1, ys[3]);
            c.closePath();
            const key = col * 13 + row * 7 + left * 3 + up * 5 + seed;
            c.fillStyle = rings[ring % rings.length];
            c.fill();
            c.clip();
            /* Light runs differently over every piece. */
            c.fillStyle = (col + (left > 0 ? 1 : 0)) % 2 ? "#fff" : "#000";
            c.globalAlpha = 0.03 + noise(key, 2) * 0.09;
            c.fillRect(Math.min(x0, x1), my - s.h, w, s.h * 2);
            c.globalAlpha = 1;
            const box = [Math.min(x0, x1), Math.min(...ys), w, h * 2] as const;
            grain(
              c,
              ...box,
              Math.atan2(-up * h, left * w),
              key,
              rings[ring % rings.length] === night ? "#000" : brown,
              14,
            );
            c.restore();
            c.strokeStyle = brown;
            c.globalAlpha = 0.34;
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(x0, ys[1]);
            c.lineTo(x1, ys[2]);
            c.stroke();
            c.globalAlpha = 1;
          }
    c.restore();
  };
  face(spots.front, 14, 11, 1);
  face(spots.top, 14, 12, 40);
  face(spots.side, 10, 11, 90);

  const p = spots.plain;
  c.fillStyle = birch;
  c.fillRect(p.x - 8, p.y - 8, p.w + 16, p.h + 16);
  grain(c, p.x, p.y, p.w, p.h, 0.02, 7, brown, 120);
  return canvas;
}
