/* Pigments meet in OKLab, a space where halfway looks halfway, and keep a little of the
   strength that plain averaging would lose. The further apart they are, the darker they mix. */

import type { Mix } from "./potions";

export type Rgb = [number, number, number];

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) =>
  v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055;

export function toLab([r, g, b]: Rgb): Rgb {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function toRgb([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** The three pigments of the page, as OKLab. */
export type Pigments = [Rgb, Rgb, Rgb];

export function blend(mix: Mix | number[], p: Pigments): Rgb {
  const all = mix[0] + mix[1] + mix[2] || 1;
  const [x, y, z] = [mix[0] / all, mix[1] / all, mix[2] / all];
  const at = (i: number) => p[0][i] * x + p[1][i] * y + p[2][i] * z;
  const [L, a, b] = [at(0), at(1), at(2)];
  const full = Math.hypot(p[0][1], p[0][2]) * x + Math.hypot(p[1][1], p[1][2]) * y;
  const want = full + Math.hypot(p[2][1], p[2][2]) * z;
  const have = Math.hypot(a, b) || 1;
  const keep = Math.min(1 + (want / have - 1) * 0.35, 2.2);
  const dusk = 1 - 0.27 * Math.max(0, 1 - have / want);
  return [L * dusk, a * keep, b * keep];
}

export const hexToLab = (hex: string) => {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return toLab([((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
};

export const css = (lab: Rgb) =>
  `rgb(${toRgb(lab)
    .map((v) => Math.round(v * 255))
    .join(" ")})`;
