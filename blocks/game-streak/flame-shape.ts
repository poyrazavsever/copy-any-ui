// The flame is three closed curves. Every frame each point, handles included, goes through the same bend,
// so the drawing keeps its character while it moves.
type Curve = [number, number][];

const BASE = 440;

export const outer: Curve = [
  [200, 440],
  [112, 440],
  [50, 380],
  [50, 296],
  [50, 224],
  [98, 188],
  [128, 142],
  [150, 108],
  [156, 78],
  [152, 46],
  [150, 24],
  [170, 14],
  [187, 28],
  [240, 72],
  [274, 118],
  [282, 178],
  [290, 166],
  [294, 152],
  [295, 138],
  [297, 120],
  [315, 116],
  [325, 131],
  [343, 160],
  [350, 232],
  [350, 296],
  [350, 380],
  [288, 440],
  [200, 440],
];

export const tongue: Curve = [
  [120, 380],
  [80, 378],
  [54, 312],
  [48, 252],
  [43, 218],
  [48, 186],
  [46, 164],
  [45, 144],
  [63, 138],
  [74, 151],
  [100, 180],
  [124, 214],
  [150, 250],
  [180, 300],
  [170, 380],
  [120, 380],
];

export const core: Curve = [
  [204, 410],
  [156, 410],
  [122, 376],
  [122, 332],
  [122, 290],
  [152, 270],
  [170, 236],
  [179, 219],
  [182, 206],
  [182, 194],
  [182, 178],
  [198, 173],
  [209, 184],
  [248, 224],
  [286, 276],
  [286, 332],
  [286, 376],
  [252, 410],
  [204, 410],
];

export type Bend = { t: number; sway: number; wind: number };

export function draw(curve: Curve, { t, sway, wind }: Bend, grow = 1) {
  const pts = curve.map(([x0, y0]) => {
    const x = grow === 1 ? x0 : 130 + (x0 - 130) * Math.max(0.2, grow);
    const y = grow === 1 ? y0 : 330 + (y0 - 330) * Math.max(0.2, grow);
    const h = Math.max(0, (BASE - y) / 420);
    const phase = t * 2.6 - h * 3.4 + x / 130;
    const dx =
      wind * h ** 1.8 +
      sway * h ** 1.5 * (15 * Math.sin(phase) + 6 * Math.sin(t * 5.3 - h * 6 + x / 60));
    const dy = sway * h ** 1.6 * (11 * Math.sin(t * 3.7 + x / 48) + 5 * Math.sin(t * 6.1 + x / 90));
    return `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  });
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i += 3) d += `C${pts[i]} ${pts[i + 1]} ${pts[i + 2]}`;
  return `${d}Z`;
}

export const still: Bend = { t: 0.9, sway: 0.5, wind: 0 };
