export type Point = { x: number; y: number };
export type Ring = { x: number; y: number; corner: boolean }[];

/** Five letters, 100 high. Only M, L, H, V, C and Z, always absolute. */
const DRAWN = {
  P: {
    w: 102,
    d: "M0 0H62C88 0 102 13 102 36C102 59 88 73 62 73H37V100H0ZM37 27H57C64 27 67 30 67 36.500C67 43 64 46 57 46H37Z",
  },
  L: { w: 84, d: "M0 0H37V70H84V100H0Z" },
  U: {
    w: 110,
    d: "M0 0H37V48C37 63 42 70 55 70C68 70 73 63 73 48V0H110V50C110 82 90 100 55 100C20 100 0 82 0 50Z",
  },
  M: { w: 136, d: "M0 0H42L68 46L94 0H136V100H101V48L78 88H58L35 48V100H0Z" },
} as const;
const GAP = 4;
const LEAD = 104;

const place = (rows: (keyof typeof DRAWN)[][]) =>
  rows.flatMap((row, r) => {
    let x = 0;
    return row.map((name) => {
      const at = { name, x, y: r * LEAD, d: DRAWN[name].d };
      x += DRAWN[name].w + GAP;
      return at;
    });
  });
/** In one line, and in two for upright phones. */
export const SETS = {
  line: { w: 550, h: 100, letters: place([["P", "L", "U", "M", "P"]]) },
  pile: {
    w: 304,
    h: 204,
    letters: place([
      ["P", "L", "U"],
      ["M", "P"],
    ]),
  },
};
export type SetName = keyof typeof SETS;

/** Turns a drawn letter into points along its edge, close enough together to bend. */
export function rings(d: string): Ring[] {
  const out: Ring[] = [];
  let ring: Ring = [];
  let p = { x: 0, y: 0 };
  let first = p;
  const line = (to: Point) => {
    const n = Math.max(1, Math.round(Math.hypot(to.x - p.x, to.y - p.y) / 13));
    for (let i = 1; i <= n; i++)
      ring.push({
        x: p.x + ((to.x - p.x) * i) / n,
        y: p.y + ((to.y - p.y) * i) / n,
        corner: i === n,
      });
    p = to;
  };
  for (const [, c, rest] of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number);
    if (c === "M") {
      ring = [];
      p = { x: n[0], y: n[1] };
      first = p;
    } else if (c === "L") line({ x: n[0], y: n[1] });
    else if (c === "H") line({ x: n[0], y: p.y });
    else if (c === "V") line({ x: p.x, y: n[0] });
    else if (c === "C") {
      const long = Math.hypot(n[4] - p.x, n[5] - p.y);
      const steps = Math.max(3, Math.round(long / 9));
      const was = ring[ring.length - 1];
      if (was) was.corner = false;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        const mix = (a: number, b: number, e: number, f: number) =>
          u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * e + t ** 3 * f;
        ring.push({
          x: mix(p.x, n[0], n[2], n[4]),
          y: mix(p.y, n[1], n[3], n[5]),
          corner: false,
        });
      }
      p = { x: n[4], y: n[5] };
    } else {
      if (Math.hypot(first.x - p.x, first.y - p.y) > 0.5) line(first);
      out.push(ring);
    }
  }
  return out;
}
