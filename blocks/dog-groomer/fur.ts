import type { Coat } from "./salon";

/**
 * The coat. A dog is a handful of rounded limbs; every limb is covered with locks,
 * and every lock knows how it lies when it is tidy and how it sticks out when it is not.
 */

export type Lock = {
  id: number;
  x: number;
  y: number;
  len: number;
  wide: number;
  /** Direction when combed, in radians. */
  dir: number;
  /** How far it is turned away when tangled. */
  off: number;
  /** Four fixed random numbers between -1 and 1. */
  k: [number, number, number, number];
  tone: number;
};

/** A limb: a capsule from a to b whose radius goes from ra to rb. */
type Limb = { ax: number; ay: number; bx: number; by: number; ra: number; rb: number };

type Part = {
  name: string;
  limbs: Limb[];
  /** Direction of the combed hair in degrees, 0 is towards the tail, 90 is down. */
  flow: (x: number, y: number) => number;
  size?: number;
  shade?: number;
};

export type Tuft = { name: string; base: string; locks: Lock[]; shade: number };

const rad = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));

const noise = (n: number) => {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (((h ^ (h >>> 16)) >>> 0) / 4294967296) * 2 - 1;
};

const limb = (ax: number, ay: number, bx: number, by: number, ra: number, rb: number): Limb => ({
  ax,
  ay,
  bx,
  by,
  ra,
  rb,
});

/** Distance to the edge of a limb, negative inside. */
function edge(l: Limb, x: number, y: number) {
  const dx = l.bx - l.ax;
  const dy = l.by - l.ay;
  const t = Math.min(
    1,
    Math.max(0, ((x - l.ax) * dx + (y - l.ay) * dy) / (dx * dx + dy * dy || 1)),
  );
  return Math.hypot(x - l.ax - dx * t, y - l.ay - dy * t) - mix(l.ra, l.rb, t);
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** The outline of a limb: two circles and the tangents that join them. */
function outline(l: Limb) {
  const dist = Math.hypot(l.bx - l.ax, l.by - l.ay) || 1;
  const along = Math.atan2(l.by - l.ay, l.bx - l.ax);
  const lean = Math.acos((l.ra - l.rb) / dist);
  const at = (cx: number, cy: number, r: number, a: number) =>
    `${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)}`;
  const big = lean < Math.PI / 2 ? 0 : 1;
  return `M${at(l.ax, l.ay, l.ra, along + lean)}A${l.ra} ${l.ra} 0 ${1 - big} 1 ${at(l.ax, l.ay, l.ra, along - lean)}L${at(l.bx, l.by, l.rb, along - lean)}A${l.rb} ${l.rb} 0 ${big} 1 ${at(l.bx, l.by, l.rb, along + lean)}Z`;
}

/** Where the hair of the legs ends, just above the table. */
const FLOOR = 622;

const CUT: Record<Coat, { gap: number; row: number; len: number; wide: number; mess: number }> = {
  curly: { gap: 39, row: 32, len: 25, wide: 25, mess: 2.6 },
  long: { gap: 31, row: 33, len: 82, wide: 30, mess: 1.25 },
  wire: { gap: 25, row: 25, len: 47, wide: 18, mess: 1.15 },
};

function cover(parts: Part[], coat: Coat): Tuft[] {
  const cut = CUT[coat];
  let id = 0;
  return parts.map((part, p) => {
    const size = part.size ?? 1;
    const gap = cut.gap * mix(0.55, 1, size);
    const row = cut.row * mix(0.55, 1, size);
    const x0 = Math.min(...part.limbs.flatMap((l) => [l.ax - l.ra, l.bx - l.rb]));
    const x1 = Math.max(...part.limbs.flatMap((l) => [l.ax + l.ra, l.bx + l.rb]));
    const y0 = Math.min(...part.limbs.flatMap((l) => [l.ay - l.ra, l.by - l.rb]));
    const y1 = Math.max(...part.limbs.flatMap((l) => [l.ay + l.ra, l.by + l.rb]));
    const found: (Omit<Lock, "id"> & { order: number })[] = [];
    let n = p * 5000;
    const add = (x: number, y: number) => {
      const dir = part.flow(x, y) * rad;
      const k: Lock["k"] = [noise(n + 2), noise(n + 3), noise(n + 4), noise(n + 5)];
      // Light falls from the upper left; a little noise keeps the rows from banding.
      const low = (y - y0) / (y1 - y0) + ((x - x0) / (x1 - x0)) * 0.18 + k[3] * 0.09;
      found.push({
        x: r1(x),
        y: r1(y),
        // The legs end at the table, so their hair does too.
        len: r1(Math.min(cut.len * size * (1 + k[0] * 0.1), Math.max(16, FLOOR - y))),
        wide: r1(cut.wide * mix(0.5, 1, size)),
        dir,
        off: (k[1] < 0 ? -1 : 1) * mix(0.35, 1, Math.abs(k[1])) * cut.mess,
        k,
        tone: Math.min(3, Math.max(0, Math.floor(low * 2.7) + (part.shade ?? 0))),
        order: x * Math.cos(dir) + y * Math.sin(dir),
      });
    };
    for (let j = 0; y0 + j * row <= y1; j += 1) {
      for (let i = 0; x0 + i * gap <= x1 + gap; i += 1) {
        n += 7;
        const x = x0 + (i + (j % 2 ? 0.5 : 0)) * gap + noise(n) * gap * 0.16;
        const y = y0 + j * row + noise(n + 1) * row * 0.16;
        const depth = Math.min(...part.limbs.map((l) => edge(l, x, y)));
        if (depth > -5) continue;
        add(x, y);
      }
    }
    // More hair along the edge, except where it already hangs over it, so no skin shows.
    const curly = coat === "curly";
    const inset = curly ? 9 : 3;
    for (const l of part.limbs) {
      const rings = [
        [l.ax, l.ay, l.ra],
        [(l.ax * 2 + l.bx) / 3, (l.ay * 2 + l.by) / 3, (l.ra * 2 + l.rb) / 3],
        [(l.ax + l.bx * 2) / 3, (l.ay + l.by * 2) / 3, (l.ra + l.rb * 2) / 3],
        [l.bx, l.by, l.rb],
      ];
      for (const [cx, cy, r] of rings) {
        const steps = Math.ceil((r * 6.3) / (gap * 0.65));
        for (let i = 0; i < steps; i += 1) {
          n += 7;
          const a = (i / steps) * Math.PI * 2;
          const x = cx + Math.cos(a) * (r - inset);
          const y = cy + Math.sin(a) * (r - inset);
          if (y > FLOOR - 14) continue;
          if (Math.min(...part.limbs.map((other) => edge(other, x, y))) < -inset - 3) continue;
          if (!curly && Math.cos(a - part.flow(x, y) * rad) > 0.7) continue;
          if (found.some((lock) => Math.hypot(lock.x - x, lock.y - y) < gap * 0.55)) continue;
          add(x, y);
        }
      }
    }
    // Like roof tiles: the lock nearer to the root lies on top.
    found.sort((a, b) => b.order - a.order);
    return {
      name: part.name,
      base: part.limbs.map((l) => outline({ ...l, ra: l.ra - 5, rb: l.rb - 5 })).join(""),
      shade: 1 + (part.shade ?? 0),
      locks: found.map(({ order: _, ...lock }) => ({ ...lock, id: id++ })),
    };
  });
}

const DOG: Part[] = [
  {
    name: "tail",
    limbs: [limb(772, 292, 846, 196, 30, 30), limb(846, 196, 884, 112, 30, 18)],
    flow: (x, y) => mix(-105, 35, (x - 760 + (y - 200) * 0.55) / 150),
    size: 0.9,
  },
  {
    name: "farFront",
    limbs: [limb(462, 420, 470, 586, 46, 36)],
    flow: () => 88,
    size: 0.72,
    shade: 1,
  },
  {
    name: "farHind",
    limbs: [limb(650, 420, 640, 586, 50, 36)],
    flow: () => 88,
    size: 0.72,
    shade: 1,
  },
  {
    name: "nearFront",
    limbs: [limb(372, 410, 362, 586, 58, 44)],
    flow: (x) => mix(98, 80, (x - 310) / 110),
    size: 0.78,
  },
  {
    name: "nearHind",
    limbs: [limb(728, 390, 752, 586, 74, 44)],
    flow: (x) => mix(96, 72, (x - 670) / 140),
    size: 0.78,
  },
  {
    name: "body",
    limbs: [limb(402, 325, 706, 326, 126, 122)],
    flow: (_, y) => mix(6, 88, ((y - 200) / 230) ** 0.8 || 0),
  },
  {
    name: "neck",
    limbs: [limb(372, 330, 288, 205, 104, 78)],
    flow: (x, y) => mix(100, 36, (x - 260 - (y - 200) * 0.2) / 190),
  },
  {
    name: "head",
    limbs: [limb(268, 160, 252, 178, 88, 84)],
    flow: (x, y) => mix(-14, 100, (y - 70) / 150 + (250 - x) / 420),
    size: 0.72,
  },
  {
    name: "muzzle",
    limbs: [limb(226, 200, 146, 206, 54, 42)],
    flow: (x) => mix(116, 84, (x - 100) / 160),
    size: 0.6,
  },
  {
    name: "ear",
    limbs: [limb(312, 118, 346, 214, 28, 44)],
    flow: (x) => mix(98, 66, (x - 280) / 100),
    size: 0.76,
    shade: 1,
  },
];

const PUPPY: Part[] = [
  {
    name: "head",
    limbs: [limb(300, 208, 300, 232, 122, 126)],
    flow: (x, y) => Math.atan2(y - 150, x - 300) / rad,
    size: 0.9,
  },
  {
    name: "muzzle",
    limbs: [limb(282, 278, 318, 278, 50, 50)],
    flow: (x, y) => Math.atan2(y - 235, x - 300) / rad,
    size: 0.55,
  },
  {
    name: "earLeft",
    limbs: [limb(196, 140, 158, 250, 34, 50)],
    flow: () => 100,
    size: 0.86,
    shade: 1,
  },
  {
    name: "earRight",
    limbs: [limb(404, 140, 442, 250, 34, 50)],
    flow: () => 80,
    size: 0.86,
    shade: 1,
  },
];

export const growDog = (coat: Coat) => cover(DOG, coat);
export const growPuppy = () => cover(PUPPY, "curly");

/** The nine corners a curl is drawn with. */
const RING = Array.from({ length: 9 }, (_, i) => (i / 9) * Math.PI * 2);

/** One lock as an SVG path. mess: 1 is tangled, 0 is tidy. bend: how far the comb holds it aside. */
export function draw(coat: Coat, lock: Lock, mess: number, bend: number) {
  const { len, wide, k } = lock;
  const angle = lock.dir + lock.off * mess + bend;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  if (coat === "curly") {
    // A curl is a round puff with a coil in it; tangled, it is a lump with corners.
    const cx = lock.x + Math.cos(lock.dir + bend) * len * (0.35 + mess * 0.35);
    const cy = lock.y + Math.sin(lock.dir + bend) * len * (0.35 + mess * 0.35);
    const ring = RING.map((a, i) => {
      const r = len * (1 + mess * 0.62 * noise(lock.id * 31 + i));
      const turned = a + angle;
      return [cx + Math.cos(turned) * r, cy + Math.sin(turned) * r];
    });
    const last = ring[8];
    let d = `M${r1((last[0] + ring[0][0]) / 2)} ${r1((last[1] + ring[0][1]) / 2)}`;
    ring.forEach((point, i) => {
      const next = ring[(i + 1) % 9];
      d += `Q${r1(point[0])} ${r1(point[1])} ${r1((point[0] + next[0]) / 2)} ${r1((point[1] + next[1]) / 2)}`;
    });
    const at = (u: number) => `${r1(cx + cos * len * u)} ${r1(cy + sin * len * u)}`;
    const turn = Math.round(angle / rad);
    const arc = (r: number) => `A${r1(len * r)} ${r1(len * r * (1 - mess * 0.55))} ${turn} 0 1 `;
    return `${d}ZM${at(0.55)}${arc(0.48)}${at(-0.41)}${arc(0.33)}${at(0.25)}`;
  }

  const wire = coat === "wire";
  const reach = len * (1 + mess * (wire ? 0.18 : 0.02) * (1 + k[2]));
  const half = wide / 2;
  // Combed hair keeps a soft wave; tangled hair hooks to one side.
  const hook = reach * ((wire ? 0.05 : 0.11) + mess * k[2] * (wire ? 0.2 : 0.42) + bend * 0.32);
  const fan = wide * (0.2 + mess * (wire ? 0.75 : 0.62));
  const notch = 0.8 - mess * 0.26;
  const p = (u: number, v: number) => {
    const a = u * reach;
    return `${r1(lock.x + a * cos - v * sin)} ${r1(lock.y + a * sin + v * cos)}`;
  };
  return (
    `M${p(0, -half * 0.45)}Q${p(0.4, -half * 1.35)} ${p(0.83 + k[0] * mess * 0.15, hook * 0.7 - fan)}` +
    `L${p(notch, hook * 0.5 - fan * 0.42)}L${p(1, hook)}L${p(notch, hook * 0.5 + fan * 0.42)}` +
    `L${p(0.83 + k[3] * mess * 0.15, hook * 0.7 + fan)}Q${p(0.4, half * 1.35)} ${p(0, half * 0.45)}` +
    `M${p(0.2, 0)}Q${p(0.45, 0)} ${p(0.68, hook * 0.35)}`
  );
}

/** Someone has already started: the front of the dog is done when the page opens. */
export const START_X = 452;
export const startMess = (lock: Lock) => (lock.x + lock.k[0] * 16 < START_X ? 0 : 1);
