/* A small real fluid: a coarse grid that flows and a finer one that carries the three pigments.
   Everything lives in a unit square with the round window in it, y pointing down. */

import { blend, type Pigments, type Rgb } from "./colour";

const V = 56;
export const D = 144;
const R = 0.49;

const gamma = new Uint8ClampedArray(4096);
for (let i = 0; i < 4096; i++) {
  const v = i / 4095;
  gamma[i] = 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
}
const byte = (v: number) => gamma[v <= 0 ? 0 : v >= 1 ? 4095 : (v * 4095) | 0];

export type Fluid = ReturnType<typeof makeFluid>;

export function makeFluid(pigments: Pigments, water: Rgb) {
  let u = new Float32Array(V * V);
  let v = new Float32Array(V * V);
  let u2 = new Float32Array(V * V);
  let v2 = new Float32Array(V * V);
  const press = new Float32Array(V * V);
  const div = new Float32Array(V * V);
  const wet = new Uint8Array(V * V);
  let dye = [0, 1, 2].map(() => new Float32Array(D * D));
  let dye2 = [0, 1, 2].map(() => new Float32Array(D * D));
  const light = new Float32Array(D * D);
  const image = new ImageData(D, D);
  let clock = 0;
  let top = 0.5;

  /** Where the surface stands, 0 at the top of the window. */
  const level = (y: number) => {
    top = y;
    for (let j = 0; j < V; j++)
      for (let i = 0; i < V; i++) {
        const x = (i + 0.5) / V;
        const h = (j + 0.5) / V;
        wet[j * V + i] = Math.hypot(x - 0.5, h - 0.5) < R && h > y ? 1 : 0;
      }
  };
  level(top);

  const at = (f: Float32Array, n: number, x: number, y: number) => {
    const fx = Math.max(0, Math.min(n - 1.001, x * n - 0.5));
    const fy = Math.max(0, Math.min(n - 1.001, y * n - 0.5));
    const i = fx | 0;
    const j = fy | 0;
    const a = fx - i;
    const b = fy - j;
    const k = j * n + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + n] * (1 - a) + f[k + n + 1] * a) * b;
  };

  function flow(dt: number, heat: number) {
    const fade = Math.exp(-dt * 0.55);
    for (let j = 0; j < V; j++)
      for (let i = 0; i < V; i++) {
        const k = j * V + i;
        if (!wet[k]) {
          u2[k] = 0;
          v2[k] = 0;
          continue;
        }
        const x = (i + 0.5) / V;
        const y = (j + 0.5) / V;
        const px = x - u[k] * dt;
        const py = y - v[k] * dt;
        /* Warm water climbs in plumes that wander, and the whole pot turns a little. */
        const plume =
          Math.sin(x * 17 + Math.sin(clock * 0.43) * 3 + y * 3) +
          0.7 * Math.sin(x * 31 - clock * 0.61);
        const low = Math.max(0, y - 0.45) * 2;
        u2[k] = at(u, V, px, py) * fade + dt * (y - 0.68) * -0.16;
        v2[k] =
          at(v, V, px, py) * fade - dt * (plume * low * (0.1 + heat * 1.15) - (x - 0.5) * 0.12);
      }
    [u, u2] = [u2, u];
    [v, v2] = [v2, v];
    for (let j = 1; j < V - 1; j++)
      for (let i = 1; i < V - 1; i++) {
        const k = j * V + i;
        div[k] = wet[k] ? (u[k + 1] - u[k - 1] + v[k + V] - v[k - V]) * 0.5 : 0;
      }
    for (let n = 0; n < 16; n++)
      for (let j = 1; j < V - 1; j++)
        for (let i = 1; i < V - 1; i++) {
          const k = j * V + i;
          if (!wet[k]) continue;
          const p = press[k];
          press[k] =
            ((wet[k - 1] ? press[k - 1] : p) +
              (wet[k + 1] ? press[k + 1] : p) +
              (wet[k - V] ? press[k - V] : p) +
              (wet[k + V] ? press[k + V] : p) -
              div[k]) /
            4;
        }
    for (let j = 1; j < V - 1; j++)
      for (let i = 1; i < V - 1; i++) {
        const k = j * V + i;
        if (!wet[k]) continue;
        const p = press[k];
        u[k] -= ((wet[k + 1] ? press[k + 1] : p) - (wet[k - 1] ? press[k - 1] : p)) * 0.5;
        v[k] -= ((wet[k + V] ? press[k + V] : p) - (wet[k - V] ? press[k - V] : p)) * 0.5;
      }
  }

  /** Carries the pigments along, and lets the pot even out towards what is really in it. */
  function carry(dt: number, aim: number[]) {
    const pull = 1 - Math.exp(-dt * 0.42);
    const from = Math.max(0, ((top - 0.04) * D) | 0);
    for (let j = from; j < D; j++) {
      const y = (j + 0.5) / D;
      const half = Math.sqrt(Math.max(0, 0.25 - (y - 0.5) ** 2)) + 0.02;
      const a = Math.max(0, ((0.5 - half) * D) | 0);
      const b = Math.min(D, ((0.5 + half) * D) | 0);
      for (let i = a; i < b; i++) {
        const k = j * D + i;
        const x = (i + 0.5) / D;
        const px = x - at(u, V, x, y) * dt;
        const py = Math.max(top, y - at(v, V, x, y) * dt);
        const r = Math.sin(x * 9 + clock * 0.21) * Math.sin(y * 11 - clock * 0.17 + x * 4);
        for (let c = 0; c < 3; c++) {
          const was = at(dye[c], D, px, py);
          const want = aim[c] * (1 + 0.62 * (c === 0 ? r : c === 1 ? -r : r * 0.4));
          dye2[c][k] = was + (want - was) * pull;
        }
      }
    }
    [dye, dye2] = [dye2, dye];
  }

  return {
    level,
    /** Everything the colour of the mix at once, for the first picture. */
    fill: (aim: number[]) => {
      for (let c = 0; c < 3; c++) dye[c].fill(aim[c]);
    },
    push: (x: number, y: number, dx: number, dy: number, size: number) => {
      for (let j = 0; j < V; j++)
        for (let i = 0; i < V; i++) {
          const q = ((i + 0.5) / V - x) ** 2 + ((j + 0.5) / V - y) ** 2;
          const w = Math.exp(-q / (size * size));
          u[j * V + i] += dx * w;
          v[j * V + i] += dy * w;
        }
    },
    pour: (x: number, y: number, of: readonly number[], size: number, amount: number) => {
      const r = Math.ceil(size * 2.4 * D);
      const ci = (x * D) | 0;
      const cj = (y * D) | 0;
      for (let j = Math.max(0, cj - r); j < Math.min(D, cj + r); j++)
        for (let i = Math.max(0, ci - r); i < Math.min(D, ci + r); i++) {
          const q = ((i + 0.5) / D - x) ** 2 + ((j + 0.5) / D - y) ** 2;
          const w = Math.min(1, Math.exp(-q / (size * size)) * amount);
          for (let c = 0; c < 3; c++) {
            const k = j * D + i;
            dye[c][k] += (of[c] - dye[c][k]) * w;
          }
        }
    },
    step: (dt: number, heat: number, aim: number[]) => {
      clock += dt;
      flow(dt, heat);
      carry(dt, aim);
    },
    paint: (heat: number) => {
      const px = image.data;
      const from = Math.max(1, ((top - 0.03) * D) | 0);
      for (let j = from; j < D; j++)
        for (let i = 0; i < D; i++) {
          const k = j * D + i;
          const mix = [dye[0][k], dye[1][k], dye[2][k]];
          const all = mix[0] + mix[1] + mix[2];
          const strong = 1 - Math.exp(-all * 1.5);
          const c = blend(mix, pigments);
          const x = (i + 0.5) / D - 0.5;
          const y = (j + 0.5) / D - 0.5;
          const rim = Math.min(1, (x * x + y * y) * 4);
          let L = water[0] + (c[0] - water[0]) * strong;
          light[k] = L + (c[1] - c[2]) * 0.35 * strong;
          const slope = i && j ? light[k] - light[k - D - 1] : 0;
          L *= 1.05 - 0.5 * rim * rim * rim - 0.16 * Math.max(0, y) + slope * 2.2;
          L += heat * 0.13 * Math.max(0, y + 0.05) * (1 - rim * 0.5);
          const a = water[1] + (c[1] - water[1]) * strong;
          const b = water[2] + (c[2] - water[2]) * strong;
          const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
          const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
          const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
          const o = k * 4;
          px[o] = byte(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
          px[o + 1] = byte(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
          px[o + 2] = byte(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
          px[o + 3] = 255;
        }
      return image;
    },
  };
}
