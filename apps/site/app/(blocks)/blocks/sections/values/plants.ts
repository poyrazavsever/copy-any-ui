/*
 * Six small line drawings on a 140 x 190 sheet. The ground is y = 190 and every plant starts at
 * (70, 190). A part grows from its own joint once the stem has reached it.
 */

export type Part = { d: string; at: [number, number]; when: number };
export type Plant = { stem: string; parts: Part[] };
type Pt = [number, number];

const r = (n: number) => Math.round(n * 10) / 10;

/** Point and direction on a cubic stem. */
function on(c: [Pt, Pt, Pt, Pt], t: number): { p: Pt; a: number } {
  const u = 1 - t;
  const f = (i: 0 | 1) =>
    u * u * u * c[0][i] + 3 * u * u * t * c[1][i] + 3 * u * t * t * c[2][i] + t * t * t * c[3][i];
  const g = (i: 0 | 1) =>
    3 * u * u * (c[1][i] - c[0][i]) +
    6 * u * t * (c[2][i] - c[1][i]) +
    3 * t * t * (c[3][i] - c[2][i]);
  return { p: [f(0), f(1)], a: Math.atan2(g(1), g(0)) };
}

const stemOf = (c: [Pt, Pt, Pt, Pt]) =>
  `M${c[0].join(" ")}C${c[1].join(" ")} ${c[2].join(" ")} ${c[3].join(" ")}`;

/** An almond leaf from `p`, pointing along `a`; `bend` curls the tip, `vein` adds the midrib. */
function leaf([x, y]: Pt, a: number, len: number, wide: number, bend = 0, vein = false) {
  const at = (l: number, w: number) =>
    `${r(x + Math.cos(a) * l - Math.sin(a) * w)} ${r(y + Math.sin(a) * l + Math.cos(a) * w)}`;
  const tip = at(len, bend);
  let d = `M${r(x)} ${r(y)}C${at(len * 0.25, wide)} ${at(len * 0.7, wide + bend * 0.6)} ${tip}C${at(len * 0.7, -wide * 0.7 + bend * 0.6)} ${at(len * 0.25, -wide)} ${r(x)} ${r(y)}`;
  if (vein) d += `M${r(x)} ${r(y)}Q${at(len * 0.5, bend * 0.2)} ${at(len * 0.78, bend * 0.6)}`;
  return d;
}

const ring = ([x, y]: Pt, q: number) =>
  `M${r(x - q)} ${r(y)}a${q} ${q} 0 1 1 ${2 * q} 0a${q} ${q} 0 1 1 ${-2 * q} 0`;

const joint = (p: Pt): Pt => [r(p[0]), r(p[1])];

function pairs(
  c: [Pt, Pt, Pt, Pt],
  n: number,
  from: number,
  to: number,
  draw: (p: Pt, a: number, side: 1 | -1, k: number) => string,
  stagger = 0,
): Part[] {
  return Array.from({ length: n * 2 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const k = Math.floor(i / 2) / Math.max(1, n - 1);
    const t = from + (to - from) * k + (side === 1 ? stagger : 0);
    const { p, a } = on(c, Math.min(1, t));
    return { d: draw(p, a, side, k), at: joint(p), when: t };
  });
}

const fernStem: [Pt, Pt, Pt, Pt] = [
  [70, 190],
  [62, 140],
  [62, 70],
  [98, 22],
];
const wheatStem: [Pt, Pt, Pt, Pt] = [
  [70, 190],
  [72, 140],
  [66, 90],
  [80, 48],
];
const oliveStem: [Pt, Pt, Pt, Pt] = [
  [70, 190],
  [84, 150],
  [52, 90],
  [74, 26],
];
const bellStem: [Pt, Pt, Pt, Pt] = [
  [70, 190],
  [58, 110],
  [62, 26],
  [122, 48],
];

const umbelTip: Pt = [70, 92];
const rays = [-68, -44, -21, 2, 24, 46, 69].map((deg, i) => {
  const a = ((deg - 90) * Math.PI) / 180;
  const len = 60 - Math.abs(deg) * 0.16;
  const end: Pt = [umbelTip[0] + Math.cos(a) * len, umbelTip[1] + Math.sin(a) * len];
  let d = `M70 92Q${r(70 + Math.cos(a) * len * 0.45)} ${r(92 + Math.sin(a) * len * 0.62)} ${r(end[0])} ${r(end[1])}`;
  for (const off of [-52, 0, 52]) {
    const b = a + (off * Math.PI) / 180;
    const q: Pt = [end[0] + Math.cos(b) * 11, end[1] + Math.sin(b) * 11];
    d += `M${r(end[0])} ${r(end[1])}L${r(q[0])} ${r(q[1])}${ring([q[0] + Math.cos(b) * 2.4, q[1] + Math.sin(b) * 2.4], 2.4)}`;
  }
  return { d, at: umbelTip, when: 0.8 + i * 0.03 };
});

export const plants = {
  fern: {
    stem: stemOf(fernStem),
    parts: pairs(fernStem, 11, 0.24, 0.97, (p, a, side, k) =>
      leaf(p, a + side * (1.15 - k * 0.45), 34 * (1 - k * 0.82) + 3, 4.6 - k * 3, side * -4),
    ),
  },
  poppy: {
    stem: "M70 190C74 150 60 110 66 66",
    parts: [
      { d: leaf([70, 165], -2.6, 44, 9, 10, true), at: [70, 165], when: 0.2 },
      { d: leaf([69, 148], -0.62, 40, 8, -9, true), at: [69, 148], when: 0.34 },
      { d: "M67 118C80 104 96 96 98 80C99 72 95 66 91 67", at: [67, 118], when: 0.5 },
      { d: "M91 67C82 68 81 80 87 84C94 87 99 77 91 67", at: [91, 67], when: 0.78 },
      {
        d: "M66 66C44 66 32 48 36 26C46 32 50 30 56 22C60 40 62 52 66 66",
        at: [66, 66],
        when: 0.86,
      },
      {
        d: "M66 66C88 66 100 48 96 26C86 32 82 30 76 22C72 40 70 52 66 66",
        at: [66, 66],
        when: 0.92,
      },
      {
        d: "M56 24C60 14 72 14 76 24M60 58C63 53 69 53 72 58M62 52V46M66 51V43M70 52V46",
        at: [66, 60],
        when: 1,
      },
    ],
  },
  wheat: {
    stem: stemOf(wheatStem),
    parts: [
      { d: leaf([71, 160], -2.35, 62, 5, 14), at: [71, 160], when: 0.18 },
      { d: leaf([70, 138], -0.85, 54, 5, -14), at: [70, 138], when: 0.32 },
      ...pairs(
        wheatStem,
        6,
        0.56,
        0.96,
        (p, a, side, k) => {
          const b = a + side * 0.42;
          const tip: Pt = [p[0] + Math.cos(b) * 18, p[1] + Math.sin(b) * 18];
          const c = a + side * (0.24 - k * 0.1);
          return `${leaf(p, b, 18, 5)}M${r(tip[0])} ${r(tip[1])}L${r(tip[0] + Math.cos(c) * 22)} ${r(tip[1] + Math.sin(c) * 22)}`;
        },
        0.03,
      ),
    ],
  },
  olive: {
    stem: stemOf(oliveStem),
    parts: [
      ...pairs(
        oliveStem,
        5,
        0.2,
        0.92,
        (p, a, side, k) => leaf(p, a + side * 0.85, 42 - k * 14, 6.4 - k * 1.6, side * -3, true),
        0.07,
      ),
      { d: `M65 94L46 92${ring([40, 92], 6)}`, at: [65, 94], when: 0.84 },
    ],
  },
  umbel: {
    stem: "M70 190C66 160 73 124 70 92",
    parts: [
      {
        d: "M69 164C56 156 46 150 36 136M58 157C52 158 46 157 41 153M50 150C50 144 48 139 45 134",
        at: [69, 164],
        when: 0.25,
      },
      {
        d: "M71 142C84 134 92 128 100 114M81 135C87 137 93 135 98 131M89 128C88 122 90 117 92 112",
        at: [71, 142],
        when: 0.45,
      },
      ...rays,
    ],
  },
  bells: {
    stem: stemOf(bellStem),
    parts: [
      {
        d: "M70 190C36 168 22 122 30 74C52 104 66 146 70 190M70 190C54 160 42 126 34 92",
        at: [70, 190],
        when: 0.1,
      },
      ...[0.52, 0.64, 0.76, 0.88, 1].map((t, i) => {
        const { p } = on(bellStem, t);
        const [x, y] = [r(p[0]), r(p[1])];
        const z = 1 - i * 0.1;
        const h = (n: number) => r(n * z);
        return {
          d: `M${x} ${y}q${h(5)} ${h(3)} ${h(5)} ${h(10)}m0 0c${h(-9)} 0 ${h(-7)} ${h(12)} ${h(-11)} ${h(17)}q${h(4)} ${h(-1)} ${h(6)} ${h(3)}q${h(2)} ${h(-4)} ${h(5)} ${h(-3)}q${h(3)} ${h(-1)} ${h(5)} ${h(3)}q${h(2)} ${h(-4)} ${h(6)} ${h(-3)}c${h(-4)} ${h(-5)} ${h(-2)} ${h(-17)} ${h(-11)} ${h(-17)}`,
          at: [x, y] as Pt,
          when: t,
        };
      }),
    ],
  },
} satisfies Record<string, Plant>;

export type PlantName = keyof typeof plants;
