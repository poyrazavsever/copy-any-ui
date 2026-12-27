/** Leaves, grass and stars from a fixed seed, as single paths: few elements, same on server and client. */
function seeded(seed: number) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return (n - 1) / 2147483646;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const dot = (x: number, y: number, r: number) =>
  `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 1 ${r1(r * 2)} 0a${r1(r)} ${r1(r)} 0 1 1 ${r1(-r * 2)} 0Z`;

export interface Crown {
  dark: string;
  light: string;
  trunk: string;
}

/** A broad tree: clumps of leaves in two tones, the light one where the sky reaches them. */
export function broadTree(seed: number, x: number, foot: number, size: number): Crown {
  const rnd = seeded(seed);
  let dark = "";
  let light = "";
  const cy = foot - size * 1.18;
  const count = 13;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const far = 0.58 + rnd() * 0.12;
    const r = size * (0.24 + rnd() * 0.11);
    const [dx, dy] = [Math.cos(a) * size * far * 1.06, Math.sin(a) * size * far * 0.92];
    dark += dot(x + dx, cy + dy, r);
    // The same clumps again, smaller and a little higher, leave a dark edge below.
    if (dy < size * 0.2)
      light += dot(x + dx * 0.86 - size * 0.05, cy + dy * 0.86 - size * 0.06, r * 0.84);
  }
  dark += dot(x, cy, size * 0.66);
  for (let i = 0; i < 6; i++) {
    const across = (i - 2.5) * size * 0.2;
    light += dot(
      x + across - size * 0.04,
      cy - size * 0.2 + rnd() * size * 0.2,
      size * (0.19 + rnd() * 0.08),
    );
  }
  light += dot(x - size * 0.06, cy - size * 0.28, size * 0.36);
  const w = size * 0.07;
  const trunk = `M${r1(x - w)} ${r1(foot)}L${r1(x - w * 0.6)} ${r1(cy)}H${r1(x + w * 0.6)}L${r1(x + w)} ${r1(foot)}Z`;
  return { dark, light, trunk };
}

/** The wood on the far shore: a bumpy line along the water. */
export function shore(seed: number, from: number, to: number, y: number, size: number) {
  const rnd = seeded(seed);
  let d = "";
  for (let x = from; x < to; x += size * (0.5 + rnd() * 0.5)) {
    const swell = 0.6 + 0.4 * Math.sin(x / 90) + rnd() * 0.5;
    d += dot(x, y - size * 0.25 * swell, size * (0.45 + 0.35 * swell));
  }
  return d;
}

/** Blades of grass that bend, in one path. */
export function grass(
  seed: number,
  count: number,
  from: number,
  to: number,
  y: number,
  tall: number,
) {
  const rnd = seeded(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = from + rnd() * (to - from);
    const h = tall * (0.45 + rnd() * 0.55);
    const lean = (rnd() - 0.45) * h * 0.7;
    const foot = y + rnd() * tall * 0.3;
    const w = 1.4 + tall * 0.035;
    // Whole units, counted from the foot of the blade, keep these long paths short.
    const [tipX, tipY, wide] = [
      Math.round(lean + w),
      -Math.round(h),
      Math.max(2, Math.round(w * 2)),
    ];
    d += `M${Math.round(x - w)} ${Math.round(foot)}q${Math.round(w)}${Math.round(tipY * 0.6)} ${tipX} ${tipY}q${Math.round((wide - tipX) * 0.9)}${-tipY > 0 ? " " : ""}${Math.round(-tipY * 0.5)} ${wide - tipX} ${-tipY}z`;
  }
  return d;
}

/** Daisies: smaller and denser the further away they are. */
export function flowers(seed: number, count: number, width: number, top: number, bottom: number) {
  const rnd = seeded(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const t = rnd() ** 1.6;
    d += dot(rnd() * width, top + (bottom - top) * t, 1 + t * 2.6);
  }
  return d;
}

export function stars(seed: number, count: number, width: number, height: number) {
  const rnd = seeded(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    d += dot(rnd() * width, rnd() ** 1.4 * height, 0.7 + rnd() ** 4 * 1.7);
  }
  return d;
}

/** Light on the water: short strokes that get longer towards you. */
export function glitter(seed: number, count: number, width: number, top: number, bottom: number) {
  const rnd = seeded(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const t = rnd();
    d += `M${r1(rnd() * width)} ${r1(top + (bottom - top) * t)}h${r1(14 + t * 60 * rnd())}`;
  }
  return d;
}
