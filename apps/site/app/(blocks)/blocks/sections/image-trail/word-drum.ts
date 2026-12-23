import { projects } from "./projects";

/*
 * The word is printed on a drum that lies across the page: outline, solid, outline for each
 * project. Every pixel column of the drum is turned a little further than the one before it, so
 * the word tips out of its solid row into its outline, and turning the dial rolls the next one in.
 */

/** Rows flatten towards the rim and never quite reach it, so no letter is ever cut in half. */
const rim = (q: number) => Math.tanh(q * 1.12);
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** How far each column is turned, in rows. Rises along the word with a slow wave on top. */
const lean = (x: number) => -0.42 + 0.98 * x ** 1.5 + 0.13 * Math.sin(x * Math.PI * 2.3 + 0.5);

export function wordDrum(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  let prints: HTMLCanvasElement[][] = [];

  const print = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    canvas.width = w;
    canvas.height = h;
    const css = getComputedStyle(canvas);
    const face = css.getPropertyValue("--font-display");
    const ink = css.getPropertyValue("--sec-fg");
    const tall = Math.round(h * 0.56);
    const line = Math.max(1.25, w / dpr / 560) * dpr;
    prints = projects.map(({ word }) =>
      [false, true].map((solid) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = tall;
        const p = c.getContext("2d");
        if (!p) return c;
        p.font = `expanded 900 200px ${face}`;
        const m = p.measureText(word);
        const cap = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const kx = (w - line * 4) / wide;
        const ky = (tall * 0.86) / cap;
        p.setTransform(
          kx,
          0,
          0,
          ky,
          line * 2 + m.actualBoundingBoxLeft * kx,
          tall * 0.07 + m.actualBoundingBoxAscent * ky,
        );
        if (solid) {
          p.fillStyle = ink;
          p.fillText(word, 0, 0);
          return c;
        }
        // An even hairline: stroke double, then knock the inside back out.
        p.strokeStyle = ink;
        p.lineJoin = "round";
        p.lineWidth = (line * 2) / Math.sqrt(kx * ky);
        p.strokeText(word, 0, 0);
        p.globalCompositeOperation = "destination-out";
        p.fillText(word, 0, 0);
        return c;
      }),
    );
  };

  /** p: dial position, whole numbers are projects. */
  const draw = (p: number) => {
    if (!ctx || !prints.length) return;
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    const r = h / 2;
    const cell = Math.max(1, Math.round(w / 900));
    for (let x = 0; x < w; x += cell) {
      const c = p * 3 + 1 + lean(x / w);
      for (let k = Math.floor(c - 1.6); k <= Math.ceil(c + 1.6); k++) {
        const y0 = r + r * rim(k - 0.5 - c);
        const y1 = r + r * rim(k + 0.5 - c);
        // Slivers at the rim fade out instead of piling up into a line.
        const show = Math.min(1, ((y1 - y0) / h - 0.075) / 0.08);
        if (show <= 0) continue;
        const art = prints[mod(Math.floor(k / 3), projects.length)][mod(k, 3) === 1 ? 1 : 0];
        ctx.globalAlpha = show;
        ctx.drawImage(art, x, 0, cell, art.height, x, y0, cell, y1 - y0);
      }
    }
  };

  return { print, draw };
}
