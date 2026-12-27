import type { Good } from "./shop";
import type { Painter } from "./weave";
import {
  FREE,
  GREEN,
  type Rgb,
  ROWS,
  rowIsGreen,
  STAKES,
  TAN,
  TAU,
  WALL,
  weaver,
  wide,
} from "./willow";

/* The same basket with plain strokes, for browsers without WebGL. */

const ink = (c: Rgb, k = 1) =>
  `rgb(${c.map((v) => Math.round(Math.min(1, v * k) * 255)).join(" ")})`;

export function makeFlat(
  canvas: HTMLCanvasElement,
  pictures: Record<Good, HTMLImageElement>,
): Painter | null {
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
    },
    draw({ view, pieces, head, fold }) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.scale(canvas.width / view.w, canvas.height / view.h);
      pen.lineCap = "round";
      const oval = (r: number, y: number, x = 0) => {
        const [a, b, c] = [
          view.project(x - r, y, 0),
          view.project(x, y, -r),
          view.project(x, y, r),
        ];
        pen.beginPath();
        pen.ellipse(a.x + r * a.k, (b.y + c.y) / 2, r * a.k, (c.y - b.y) / 2, 0, 0, TAU);
        pen.fill();
      };
      pen.fillStyle = "rgb(70 45 10 / 0.2)";
      oval(1.12, 0, 0.12);
      pen.fillStyle = ink(TAN, 0.62);
      oval(0.92, 0.04);

      const stake = (k: number, back: boolean) => {
        const a = (k / STAKES) * TAU;
        if (Math.sin(a) < 0 !== back) return;
        pen.strokeStyle = ink(GREEN, back ? 0.8 : 1);
        pen.beginPath();
        for (let i = 0; i <= 26; i++) {
          const y = i < 2 ? i * WALL : WALL + ((i - 1) / 25) * FREE;
          const s = Math.max(0, y - WALL);
          const f = fold > 0.5 ? 1 : 0;
          const turn = (f * Math.PI * Math.min(s, 0.449)) / 0.449;
          const r = 0.449 / Math.PI;
          const side = f ? r * (1 - Math.cos(turn)) : s * s * 0.2 * Math.sin(k * 5.1);
          const high = f ? r * Math.sin(turn) - Math.max(0, s - 0.449) : s;
          const far = wide(Math.min(y, WALL)) + (f ? 0 : s * s * 0.18);
          const q = view.project(
            Math.cos(a) * far - Math.sin(a) * side,
            Math.min(y, WALL) + high,
            Math.sin(a) * far + Math.cos(a) * side,
          );
          pen.lineWidth = q.k * 0.055;
          if (i) pen.lineTo(q.x, q.y);
          else pen.moveTo(q.x, q.y);
        }
        pen.stroke();
      };
      /* Pieces of the weaver between two crossings, those behind the stakes first. */
      const rods = (back: boolean, front: boolean) => {
        const n = Math.floor((head / TAU) * STAKES);
        for (let k = 0; k < Math.min(n, ROWS * STAKES); k++) {
          const mid = (k / STAKES) * TAU;
          if (Math.sin(mid) < 0 !== back) continue;
          const outside = k % 2 === 0;
          if ((back ? !outside : outside) !== front) continue;
          const base = rowIsGreen(Math.floor(k / STAKES)) ? GREEN : TAN;
          pen.strokeStyle = ink(base, (back ? 0.7 : 0.98) * (outside !== back ? 1 : 0.76));
          pen.beginPath();
          for (let i = 0; i <= 6; i++) {
            const p = view.project(...weaver(mid + ((i / 6 - 0.5) * TAU) / STAKES));
            pen.lineWidth = p.k * 0.058;
            if (i) pen.lineTo(p.x, p.y);
            else pen.moveTo(p.x, p.y);
          }
          pen.stroke();
        }
      };
      const half = (back: boolean) => {
        rods(back, false);
        for (let k = 0; k < STAKES; k++) stake(k, back);
        rods(back, true);
      };
      half(true);
      for (const b of [...pieces].sort((p, q) => p.p[2] + p.p[1] * 0.6 - q.p[2] - q.p[1] * 0.6)) {
        const p = view.project(...b.p);
        const r = b.r * p.k * 1.24 * b.size;
        const im = pictures[b.id];
        if (im.complete && im.naturalWidth) pen.drawImage(im, p.x - r, p.y - r, r * 2, r * 2);
      }
      half(false);
    },
    end() {},
  };
}
