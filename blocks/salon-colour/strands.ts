/** The head of hair, from behind, as numbers. Drawn on a 1000 x 828 board, centred on x = 500. */

const CX = 500;
const TOP = 26;
const EAR = 236;
const R = 158;

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const n = (v: number) => Math.round(v * 10) / 10;

/** Below the ears the hair opens a little, then swings from side to side. */
function side(u: number, y: number, phase: number) {
  const t = (y - EAR) / 520;
  const width = R * (1 + 0.2 * smooth(t / 0.55) - 0.12 * smooth((t - 0.55) / 0.45));
  const swing = 27 * smooth(t / 0.4) * Math.sin(t * 7.4 + 0.5 + phase);
  return CX + u * width + swing;
}

type Point = [number, number];

function points(u: number, end: number, phase = 0): Point[] {
  // Strands leave a short parting: the outer ones from its top, the inner ones from its foot.
  const start = TOP + 128 * (1 - Math.abs(u)) ** 1.4;
  const list: Point[] = [];
  for (let i = 0; i <= 6; i++) {
    const f = (i / 6) * (Math.PI / 2);
    list.push([CX + u * R * Math.sin(f), EAR - (EAR - start) * Math.cos(f)]);
  }
  for (let y = EAR + 44; y < end + 44; y += 44) list.push([side(u, y, phase), y]);
  return list;
}

/** Smooth curve through points (Catmull-Rom as cubics). */
function curve(p: Point[], first = "M") {
  let d = `${first}${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i];
    const b = p[i];
    const c = p[i + 1];
    const e = p[i + 2] ?? c;
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}

/** The outline, cut to any length. */
export function outline(hem: number) {
  const edge = (u: number): Point[] => [
    ...points(u, hem).filter((q) => q[1] < hem - 8),
    [side(u, hem, 0), hem],
  ];
  const left = edge(-1);
  const right = edge(1).reverse();
  const [lx] = left[left.length - 1];
  const [rx] = right[0];
  const dip = hem + (hem > 600 ? 46 : 24);
  return `${curve(left)}C${n(lx + 60)} ${dip} ${n(rx - 60)} ${dip} ${n(rx)} ${hem}${curve(right, "L")}Z`;
}

export type Strand = {
  id: string;
  d: string;
  width: number;
  tone: 0 | 1 | 2 | 3;
  delay: number;
  /** How much earlier than its neighbours it stops, when the colour cannot go all the way. */
  slack: number;
};

export const HEM = 742;
export const OUTLINE = outline(HEM);

/** Fixed scatter, the same on the server and in the browser. */
const hash = (i: number) => ((i * 7919 + 104729) % 997) / 997;

function sheet(
  count: number,
  spread: number,
  width: [number, number],
  tones: Strand["tone"][],
  seed: number,
): Strand[] {
  return Array.from({ length: count }, (_, i) => {
    const r = hash(i * 31 + seed);
    const u = ((i + 0.5) / count) * 2 - 1;
    return {
      id: `sc-${seed}-${i}`,
      d: curve(points(u * spread, HEM + 60, (r - 0.5) * 0.34)),
      width: n(width[0] + (width[1] - width[0]) * hash(i * 17 + seed + 50)),
      tone: tones[i % tones.length],
      delay: n(r * 50) / 100,
      slack: n(hash(i * 13 + seed + 9) * 100) / 1000,
    };
  });
}

const COVER = sheet(17, 1, [52, 56], [1, 1, 2, 1], 100);
const BODY = sheet(27, 0.97, [6, 15], [2, 0, 1, 2, 1, 0, 2, 1], 200);
const LIGHT = sheet(26, 0.95, [2, 4.5], [3, 0, 2, 0, 3, 2, 0], 300);

/** Wide locks for cover, narrower ones for body, thin ones for light. Order is paint order. */
export const STRANDS: Strand[] = [...COVER, ...BODY, ...LIGHT];
