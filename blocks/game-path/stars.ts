/** Real star positions: right ascension in hours, declination in degrees, magnitude, tint. */
const STARS = {
  dubhe: [11.06, 61.75, 1.8, "Dubhe"],
  merak: [11.03, 56.38, 2.4, "Merak"],
  phecda: [11.9, 53.69, 2.4, "Phecda"],
  megrez: [12.26, 57.03, 3.2, "Megrez"],
  alioth: [12.9, 55.96, 1.8, "Alioth"],
  mizar: [13.4, 54.93, 2.2, "Mizar"],
  alkaid: [13.79, 49.31, 1.9, "Alkaid"],
  polaris: [2.53, 89.26, 1.9, "Polaris"],
  yildun: [17.54, 86.59, 3.8, "Yildun"],
  epsilon: [16.77, 82.04, 3.8, "Epsilon"],
  zeta: [15.73, 77.79, 3.8, "Zeta"],
  eta: [16.29, 75.76, 4, "Eta"],
  pherkad: [15.35, 71.83, 3, "Pherkad"],
  kochab: [14.85, 74.16, 2.1, "Kochab"],
  thuban: [14.07, 64.4, 3.2, "Thuban"],
  errai: [23.66, 77.63, 3.2, "Errai"],
  caph: [0.15, 59.15, 2.3, "Caph"],
  schedar: [0.675, 56.54, 2.2, "Schedar"],
  navi: [0.945, 60.72, 2.2, "Navi"],
  ruchbah: [1.43, 60.24, 2.7, "Ruchbah"],
  segin: [1.91, 63.67, 3.3, "Segin"],
  betelgeuse: [5.92, 7.41, 0.5, "Betelgeuse"],
  bellatrix: [5.42, 6.35, 1.6, "Bellatrix"],
  alnitak: [5.68, -1.94, 1.8, "Alnitak"],
  alnilam: [5.6, -1.2, 1.7, "Alnilam"],
  mintaka: [5.53, -0.3, 2.2, "Mintaka"],
  saiph: [5.8, -9.67, 2.1, "Saiph"],
  rigel: [5.24, -8.2, 0.1, "Rigel"],
  regulus: [10.14, 11.97, 1.4, "Regulus"],
  etaLeo: [10.12, 16.76, 3.5, "Eta"],
  algieba: [10.33, 19.84, 2, "Algieba"],
  adhafera: [10.28, 23.42, 3.4, "Adhafera"],
  rasalas: [9.88, 26, 3.9, "Rasalas"],
  epsLeo: [9.76, 23.77, 3, "Algenubi"],
  zosma: [11.235, 20.52, 2.6, "Zosma"],
  chertan: [11.237, 15.43, 3.3, "Chertan"],
  denebola: [11.82, 14.57, 2.1, "Denebola"],
  deneb: [20.69, 45.28, 1.3, "Deneb"],
  sadr: [20.37, 40.26, 2.2, "Sadr"],
  aljanah: [20.77, 33.97, 2.5, "Aljanah"],
  fawaris: [19.75, 45.13, 2.9, "Fawaris"],
  albireo: [19.51, 27.96, 3, "Albireo"],
  castor: [7.577, 31.89, 1.6, "Castor"],
  pollux: [7.755, 28.03, 1.1, "Pollux"],
  wasat: [7.335, 21.98, 3.5, "Wasat"],
  mekbuda: [7.068, 20.57, 3.9, "Mekbuda"],
  mebsuta: [6.73, 25.13, 3, "Mebsuta"],
  tejat: [6.38, 22.51, 2.9, "Tejat"],
  alhena: [6.63, 16.4, 1.9, "Alhena"],
} as const;

export type StarId = keyof typeof STARS;
export type Pair = readonly [StarId, StarId];
export type Dot = { id: StarId; name: string; x: number; y: number; r: number };

export const FIGURES = {
  dipper: [
    ["dubhe", "merak"],
    ["merak", "phecda"],
    ["phecda", "megrez"],
    ["megrez", "dubhe"],
    ["megrez", "alioth"],
    ["alioth", "mizar"],
    ["mizar", "alkaid"],
  ],
  little: [
    ["polaris", "yildun"],
    ["yildun", "epsilon"],
    ["epsilon", "zeta"],
    ["zeta", "eta"],
    ["eta", "pherkad"],
    ["pherkad", "kochab"],
    ["kochab", "zeta"],
  ],
  queen: [
    ["segin", "ruchbah"],
    ["ruchbah", "navi"],
    ["navi", "schedar"],
    ["schedar", "caph"],
  ],
  hunter: [
    ["betelgeuse", "bellatrix"],
    ["betelgeuse", "alnitak"],
    ["bellatrix", "mintaka"],
    ["alnitak", "alnilam"],
    ["alnilam", "mintaka"],
    ["alnitak", "saiph"],
    ["mintaka", "rigel"],
    ["saiph", "rigel"],
  ],
  lion: [
    ["epsLeo", "rasalas"],
    ["rasalas", "adhafera"],
    ["adhafera", "algieba"],
    ["algieba", "etaLeo"],
    ["etaLeo", "regulus"],
    ["regulus", "chertan"],
    ["chertan", "denebola"],
    ["denebola", "zosma"],
    ["zosma", "chertan"],
    ["zosma", "algieba"],
  ],
  swan: [
    ["deneb", "sadr"],
    ["sadr", "albireo"],
    ["fawaris", "sadr"],
    ["sadr", "aljanah"],
  ],
  twins: [
    ["castor", "pollux"],
    ["castor", "mebsuta"],
    ["mebsuta", "tejat"],
    ["pollux", "wasat"],
    ["wasat", "mekbuda"],
    ["mekbuda", "alhena"],
  ],
} as const satisfies Record<string, readonly Pair[]>;

export type FigureId = keyof typeof FIGURES;

/** A little turn per figure, in degrees, so each one sits well in its frame. */
const SPIN: Partial<Record<FigureId, number>> = { little: 58, dipper: -8, swan: 10, twins: 24 };

export const starsOf = (pairs: readonly Pair[]) => [...new Set(pairs.flat())] as StarId[];

/** Flat map of a patch of sky (gnomonic), fitted into a box. North is up and east is left, as seen from below. */
export function chart(ids: readonly StarId[], w: number, h: number, pad: number, spin = 0): Dot[] {
  const rad = Math.PI / 180;
  const vec = ids.map((id) => {
    const [ra, dec] = STARS[id];
    const a = ra * 15 * rad;
    return [
      Math.cos(dec * rad) * Math.cos(a),
      Math.cos(dec * rad) * Math.sin(a),
      Math.sin(dec * rad),
    ];
  });
  const sum = [0, 1, 2].map((k) => vec.reduce((t, v) => t + (v[k] ?? 0), 0));
  const len = Math.hypot(...sum);
  const dec0 = Math.asin((sum[2] ?? 0) / len);
  const ra0 = Math.atan2(sum[1] ?? 0, sum[0] ?? 0);
  const flat = ids.map((id) => {
    const [ra, dec] = STARS[id];
    const d = dec * rad;
    const da = ra * 15 * rad - ra0;
    const c = Math.sin(dec0) * Math.sin(d) + Math.cos(dec0) * Math.cos(d) * Math.cos(da);
    const x = -(Math.cos(d) * Math.sin(da)) / c;
    const y = -(Math.cos(dec0) * Math.sin(d) - Math.sin(dec0) * Math.cos(d) * Math.cos(da)) / c;
    const t = spin * rad;
    return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)] as const;
  });
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((w - pad * 2) / (x1 - x0 || 1), (h - pad * 2) / (y1 - y0 || 1));
  const at = (v: number, a: number, b: number, size: number) =>
    Math.round((size / 2 + (v - (a + b) / 2) * k) * 100) / 100;
  return ids.map((id, i) => {
    const p = flat[i] ?? [0, 0];
    const [, , mag, name] = STARS[id];
    return {
      id,
      name,
      x: at(p[0], x0, x1, w),
      y: at(p[1], y0, y1, h),
      r: Math.round((3.3 - mag * 0.52) * 100) / 100,
    };
  });
}

export const figure = (id: FigureId, w: number, h: number, pad: number) =>
  chart(starsOf(FIGURES[id]), w, h, pad, SPIN[id]);

/** Fixed scatter of faint background stars. */
export function dust(count: number, seed: number) {
  let n = seed;
  const next = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    key: `d${i}`,
    x: Math.round(next() * 1000) / 10,
    y: Math.round(next() ** 1.25 * 1000) / 10,
    size: Math.round((1 + next() ** 3 * 2.4) * 10) / 10,
    wait: Math.round(next() * 60) / 10,
    blink: next() > 0.72,
  }));
}
