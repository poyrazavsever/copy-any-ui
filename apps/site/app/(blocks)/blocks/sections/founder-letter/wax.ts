/*
 * A wax seal as a height field, lit per pixel. The shape (poured rim, stamped disc, raised
 * monogram, jagged break) is computed once; moving the light only repeats the shading.
 */

export type Piece = "whole" | "top" | "bottom";
type Field = {
  n: number;
  nx: Float32Array;
  ny: Float32Array;
  shade: Float32Array;
  a: Float32Array;
};

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (lo: number, hi: number, v: number) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};

/** Three passes of a box blur, close enough to a gaussian. */
function blur(src: Float32Array, n: number, radius: number) {
  let a = src.slice();
  let b = new Float32Array(src.length);
  for (let pass = 0; pass < 6; pass++) {
    const [step, line] = pass % 2 ? [n, 1] : [1, n];
    for (let l = 0; l < n; l++) {
      let sum = 0;
      const at = (i: number) => l * line + clamp(i, 0, n - 1) * step;
      for (let i = -radius; i <= radius; i++) sum += a[at(i)];
      for (let i = 0; i < n; i++) {
        b[at(i)] = sum / (radius * 2 + 1);
        sum += a[at(i + radius + 1)] - a[at(i - radius)];
      }
    }
    [a, b] = [b, a];
  }
  return a;
}

/** The poured edge: slow lobes plus two places where the wax ran. */
const edge = (t: number) =>
  0.437 +
  0.011 * Math.sin(t * 2 + 0.6) +
  0.009 * Math.sin(t * 3 + 2.1) +
  0.006 * Math.sin(t * 5 + 4.4) +
  0.022 * Math.exp(-(((t - 0.75) / 0.3) ** 2)) +
  0.026 * Math.exp(-(((t + 2.3) / 0.36) ** 2));

/** Height of the break at x, both in 0..1. */
const crack = (x: number) =>
  0.5 +
  0.028 * Math.sin(x * 9 + 0.8) +
  0.02 * (2 * Math.abs(((x * 5.3 + 0.2) % 1) - 0.5) - 0.5) +
  0.011 * (2 * Math.abs(((x * 13.7) % 1) - 0.5) - 0.5) +
  0.003 * Math.sin(x * 140);

export function pour(n: number, piece: Piece, monogram: string, family: string): Field {
  const pen = document.createElement("canvas");
  pen.width = n;
  pen.height = n;
  const c = pen.getContext("2d", { willReadFrequently: true });
  const type = new Float32Array(n * n);
  if (c) {
    c.font = `500 ${n * 0.42}px ${family}`;
    c.textAlign = "center";
    const m = c.measureText(monogram);
    const rise = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    c.fillText(monogram, n / 2, n / 2 + rise);
    const px = c.getImageData(0, 0, n, n).data;
    for (let i = 0; i < type.length; i++) type[i] = px[i * 4 + 3] / 255;
  }
  const letter = blur(type, n, Math.max(1, Math.round(n * 0.0035)));

  const h = new Float32Array(n * n);
  const a = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      const d = Math.hypot(u - 0.5, v - 0.5);
      const t = Math.atan2(v - 0.5, u - 0.5);
      const R = edge(t);
      // The stamp was not pressed quite in the middle.
      const q = Math.hypot(u - 0.497, v - 0.494);
      const ri = 0.316 + 0.003 * Math.sin(t * 4 + 1);
      const k = clamp((d - ri) / (R - ri));
      const rim = Math.sqrt(Math.max(0, 1 - (k * 1.72 - 0.72) ** 2)) * 0.075;
      const pressed = smooth(ri + 0.012, ri - 0.014, q);
      let z = rim * (1 - pressed) + pressed * 0.026;
      z += 0.007 * smooth(0.006, 0.001, Math.abs(q - 0.288));
      z += 0.017 * letter[i] * pressed;
      // Hand-poured wax is never flat.
      z += 0.0016 * Math.sin(u * 17 + Math.sin(v * 13) * 1.6) * Math.sin(v * 15 + 1);
      let alpha = smooth(0, 1.6 / n, R - d);
      if (piece !== "whole") {
        const gap = (v - crack(u)) * (piece === "top" ? -1 : 1);
        alpha *= smooth(0, 1.4 / n, gap);
        z *= 0.35 + 0.65 * Math.sqrt(smooth(0, 0.02, gap));
      }
      h[i] = z;
      a[i] = alpha;
    }

  const soft = blur(h, n, Math.max(1, Math.round(n * 0.004)));
  const wide = blur(h, n, Math.round(n * 0.03));
  const nx = new Float32Array(n * n);
  const ny = new Float32Array(n * n);
  const shade = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const dx =
        (soft[y * n + Math.min(n - 1, x + 1)] - soft[y * n + Math.max(0, x - 1)]) * n * 0.5;
      const dy =
        (soft[Math.min(n - 1, y + 1) * n + x] - soft[Math.max(0, y - 1) * n + x]) * n * 0.5;
      const l = 1 / Math.hypot(dx * 1.05, dy * 1.05, 1);
      nx[i] = -dx * 1.05 * l;
      ny[i] = -dy * 1.05 * l;
      // Hollows stay darker than ridges.
      shade[i] = clamp(1 - (wide[i] - soft[i]) * 9, 0.68, 1.1);
    }
  return { n, nx, ny, shade, a };
}

/** Lights a field from (lx, ly), both -1..1, in the given wax colour. */
export function light(
  ctx: CanvasRenderingContext2D,
  f: Field,
  lx: number,
  ly: number,
  [r, g, b]: number[],
) {
  const img = ctx.createImageData(f.n, f.n);
  const out = img.data;
  const ll = 1 / Math.hypot(lx, ly, 0.85);
  const [x, y, z] = [lx * ll, ly * ll, 0.85 * ll];
  // Half vector between the light and a viewer straight above.
  const hl = 1 / Math.hypot(x, y, z + 1);
  const [hx, hy, hz] = [x * hl, y * hl, (z + 1) * hl];
  for (let i = 0; i < f.a.length; i++) {
    if (!f.a[i]) continue;
    const nx = f.nx[i];
    const ny = f.ny[i];
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const diff = Math.max(0, nx * x + ny * y + nz * z);
    const nh = Math.max(0, nx * hx + ny * hy + nz * hz);
    const s2 = nh * nh;
    const s8 = s2 * s2 * s2 * s2;
    const s32 = s8 * s8 * s8 * s8;
    // A weak second window on the far side keeps the shaded rim alive.
    const back = Math.max(0, -nx * 0.7 - ny * 0.6 + nz * 0.1) ** 3 * 0.16;
    const body = (0.3 + diff * 0.82 + back) * f.shade[i];
    const satin = s8 * 0.1 + s32 * 0.34;
    const o = i * 4;
    out[o] = r * body + 255 * satin;
    out[o + 1] = g * body * (0.93 + diff * 0.07) + 240 * satin;
    out[o + 2] = b * body * (0.82 + diff * 0.18) + 205 * satin;
    out[o + 3] = f.a[i] * 255;
  }
  ctx.putImageData(img, 0, 0);
}
