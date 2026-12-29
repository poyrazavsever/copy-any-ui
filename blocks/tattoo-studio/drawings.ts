/** Twelve flash drawings. Every one sits around 0,0 and its longest side is 100 units. */

export type Style = "fine" | "black" | "dots";

export type Step =
  | { kind: "line"; key: string; d: string }
  | { kind: "fill"; key: string; d: string; at: [number, number]; reach: number }
  | { kind: "dots"; key: string; d: string; at: [number, number]; size: number };

export type Drawing = {
  id: string;
  name: string;
  style: Style;
  /** Width and height in units. */
  box: [number, number];
  /** Smallest and largest size in cm, and the size it starts with. */
  min: number;
  max: number;
  start: number;
  /** The angle it starts with, in degrees. */
  turn: number;
  /** Hours of needle time at 10 cm, before the half hour of setting up. */
  work: number;
  steps: Step[];
};

const n1 = (v: number) => Math.round(v * 10) / 10;
const pt = (x: number, y: number) => `${n1(x)},${n1(y)}`;

const line = (key: string, d: string): Step => ({ kind: "line", key, d });
const fill = (key: string, d: string, x: number, y: number, reach: number): Step => ({
  kind: "fill",
  key,
  d,
  at: [x, y],
  reach,
});

type Dot = [x: number, y: number];

const dot = ([x, y]: Dot) => `M${pt(x, y)}h.01`;

/** Scattered points that sit closer together where the shade is darker. The same every time. */
function stipple(count: number, shade: (x: number, y: number) => number): Dot[] {
  const kept: Dot[] = [];
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 9000 && kept.length < count; i++) {
    const x = next() * 100 - 50;
    const y = next() * 100 - 50;
    const dark = shade(x, y);
    if (dark < 0.04) continue;
    const apart = 1.75 + (1 - dark) ** 2 * 6;
    if (kept.every(([u, v]) => Math.hypot(u - x, v - y) > apart)) kept.push([x, y]);
  }
  const order = ([x, y]: Dot) => {
    const column = Math.floor((x + 50) / 9);
    return column * 1000 + (column % 2 ? -y : y);
  };
  return kept.sort((a, b) => order(a) - order(b));
}

function dots(key: string, all: Dot[], size = 1, chunk = 12): Step[] {
  const steps: Step[] = [];
  for (let i = 0; i < all.length; i += chunk) {
    const part = all.slice(i, i + chunk);
    steps.push({ kind: "dots", key: `${key}${i}`, d: part.map(dot).join(""), at: part[0], size });
  }
  return steps;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function twig(): Step[] {
  const at = (t: number): Dot => [
    -48 + 96 * t,
    (1 - t) * (1 - t) * 16 + 2 * t * (1 - t) * -12 + t * t * -6,
  ];
  const leaf = (t: number, side: number, long: number): Step[] => {
    const [x, y] = at(t);
    const a = side * 0.72 - 0.12;
    const p = (l: number, w: number) =>
      pt(x + Math.cos(a) * l - Math.sin(a) * w, y + Math.sin(a) * l + Math.cos(a) * w);
    const w = long * 0.2;
    return [
      line(
        `leaf${t}`,
        `M${p(0, 0)}C${p(long * 0.3, w)} ${p(long * 0.7, w)} ${p(long, 0)}C${p(long * 0.7, -w)} ${p(long * 0.3, -w)} ${p(0, 0)}`,
      ),
      line(`rib${t}`, `M${p(long * 0.12, 0)}L${p(long * 0.78, 0)}`),
    ];
  };
  const olive = (t: number, drop: number): Step => {
    const [x, y] = at(t);
    return line(
      `olive${t}`,
      `M${pt(x, y)}L${pt(x + 2, y + drop)}C${pt(x + 8, y + drop + 1)} ${pt(x + 8, y + drop + 13)} ${pt(x + 2, y + drop + 13)}C${pt(x - 4, y + drop + 13)} ${pt(x - 4, y + drop + 1)} ${pt(x + 2, y + drop)}`,
    );
  };
  return [
    line("stem", "M-48,16Q0,-12 48,-6"),
    ...leaf(0.14, -1, 24),
    ...leaf(0.24, 1, 24),
    ...leaf(0.36, -1, 26),
    olive(0.46, 5),
    ...leaf(0.57, -1, 24),
    ...leaf(0.62, 1, 23),
    ...leaf(0.77, -1, 19),
    ...leaf(0.8, 1, 18),
  ];
}

function snake(): Step[] {
  const spine = (t: number): Dot => [-46 + 82 * t, Math.sin(t * Math.PI * 3.1 + 0.5) * 11];
  const half = (t: number) => 0.7 + 5.2 * Math.sin(clamp(t * 1.12 + 0.02, 0, 1) * Math.PI * 0.62);
  const side = (t: number, s: number) => {
    const [x, y] = spine(t);
    const [u, v] = spine(t + 0.004);
    const l = Math.hypot(u - x, v - y);
    const w = half(t) * s;
    return pt(x - ((v - y) / l) * w, y + ((u - x) / l) * w);
  };
  const steps: Step[] = [];
  const bands = 17;
  for (let i = 0; i < bands; i++) {
    const a = i / bands;
    const b = a + 0.72 / bands;
    const ts = [0, 1, 2, 3, 4].map((k) => a + ((b - a) * k) / 4);
    const d = `M${ts.map((t) => side(t, 1)).join("L")}L${ts
      .reverse()
      .map((t) => side(t, -1))
      .join("L")}Z`;
    const [x, y] = spine(a);
    steps.push(fill(`band${i}`, d, x, y, 5));
  }
  const [hx, hy] = spine(1);
  const [px, py] = spine(0.985);
  const a = Math.atan2(hy - py, hx - px);
  const p = (l: number, w: number) =>
    pt(hx + Math.cos(a) * l - Math.sin(a) * w, hy + Math.sin(a) * l + Math.cos(a) * w);
  steps.push(
    fill(
      "head",
      `M${p(-1, 5)}C${p(3, 8)} ${p(9, 6.5)} ${p(13, 2)}Q${p(14, 0)} ${p(13, -2)}C${p(9, -6.5)} ${p(3, -8)} ${p(-1, -5)}Z`,
      hx + 4,
      hy,
      5,
    ),
    line("tongue", `M${p(14, 0)}L${p(18, 0)}L${p(21, 2)}M${p(18, 0)}L${p(21, -2)}`),
  );
  return steps;
}

function moon(): Step[] {
  const craters = [
    [-14, -14, 9],
    [10, 4, 12],
    [-12, 19, 6.5],
    [17, -21, 5],
  ];
  return [
    line("rim", "M-44,0A44,44 0 0 1 44,0A44,44 0 0 1 -44,0"),
    ...dots(
      "m",
      stipple(520, (x, y) => {
        if (Math.hypot(x, y) > 42) return 0;
        const base = clamp(((x + y) / 60 + 0.42) / 1.3) ** 1.7;
        for (const [cx, cy, r] of craters) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < r) return clamp(0.5 - ((x - cx + y - cy) / r) * 0.6);
          if (d < r + 2.5) return base * 0.15;
        }
        return base;
      }),
    ),
  ];
}

function ridge(): Step[] {
  const top: Dot[] = [
    [-50, 26],
    [-31, 0],
    [-23, 9],
    [-3, -30],
    [9, -9],
    [18, -17],
    [50, 26],
  ];
  const height = (x: number) => {
    for (let i = 1; i < top.length; i++) {
      const [ax, ay] = top[i - 1];
      const [bx, by] = top[i];
      if (x <= bx) return ay + ((by - ay) * (x - ax)) / (bx - ax);
    }
    return 26;
  };
  const peaks = [top[1], top[3], top[5]];
  const ends = [-23, 9, 50];
  return [
    line("ridge", `M${top.map(([x, y]) => pt(x, y)).join("L")}`),
    ...dots(
      "r",
      stipple(460, (x, y) => {
        const deep = y - height(x);
        if (deep < 1.5 || y > 32) return 0;
        const i = x < ends[0] ? 0 : x < ends[1] ? 1 : 2;
        const [px, py] = peaks[i];
        const jag = Math.sin((y - py) * 0.5) * 2.2;
        const right = x > px + (y - py) * 0.1 + jag;
        return right ? clamp(1 - deep / 46) : clamp((y - 12) / 60);
      }),
    ),
  ];
}

function urchin(): Step[] {
  const big: Dot[] = [];
  const small: Dot[] = [];
  const polar = (r: number, deg: number): Dot => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  for (let ring = 0; ring < 9; ring++) {
    const r = 9 + ring * 4.8;
    for (let arm = 0; arm < 5; arm++) {
      const mid = arm * 72;
      const gap = 7 + ring * 0.35;
      big.push(polar(r, mid - gap), polar(r, mid + gap));
      if (ring > 1) small.push(polar(r, mid));
      if (ring > 0) small.push(polar(r, mid + 36), polar(r, mid + 26), polar(r, mid + 46));
      if (ring > 4) small.push(polar(r, mid + 31), polar(r, mid + 41));
    }
  }
  return [
    line("mouth", "M-5,0A5,5 0 0 1 5,0A5,5 0 0 1 -5,0"),
    ...dots("b", big, 1.9, 10),
    ...dots("s", small, 1, 12),
  ];
}

function mushroom(): Step[] {
  return [
    line("cap", "M-40,-2C-40,-32 -19,-47 0,-47C19,-47 40,-32 40,-2C27,6 -27,6 -40,-2Z"),
    line("stem", "M-9,4C-8,22 -10,36 -14,46C-5,51 6,51 14,46C10,35 8,22 9,4"),
    ...dots(
      "c",
      stipple(470, (x, y) => {
        if (y < 1 && (x / 38) ** 2 + ((y + 1) / 44) ** 2 < 1) {
          for (const [sx, sy, r] of [
            [-14, -24, 6],
            [9, -30, 5],
            [-1, -11, 4.5],
            [-27, -8, 3.5],
          ]) {
            if (Math.hypot(x - sx, y - sy) < r) return 0;
          }
          return clamp((x / 38) * 0.6 + (y + 46) / 90 - 0.1) ** 1.3;
        }
        if (y > 6 && y < 47 && Math.abs(x) < 8 + Math.max(0, y - 30) * 0.2) {
          return clamp((x + 5) / 15 + (16 - y) / 22);
        }
        return 0;
      }),
    ),
  ];
}

export const DRAWINGS: Drawing[] = [
  {
    id: "swift",
    name: "Swift",
    style: "fine",
    box: [100, 66],
    min: 4,
    max: 16,
    start: 8,
    turn: 24,
    work: 1,
    steps: [
      line(
        "body",
        "M0,-30C2.6,-29 4,-26 4.4,-21C16,-24 36,-17 50,13C36,-1 20,-8 5.4,-8C5.4,2 4.2,9 2.8,15C4.4,21 6.6,27 10,33C5.6,30 2,26 0,21C-2,26 -5.6,30 -10,33C-6.6,27 -4.4,21 -2.8,15C-4.2,9 -5.4,2 -5.4,-8C-20,-8 -36,-1 -50,13C-36,-17 -16,-24 -4.4,-21C-4,-26 -2.6,-29 0,-30Z",
      ),
      line("right", "M9,-15.5C20,-15.5 30,-10.5 38,-2"),
      line("left", "M-9,-15.5C-20,-15.5 -30,-10.5 -38,-2"),
    ],
  },
  {
    id: "twig",
    name: "Olive twig",
    style: "fine",
    box: [100, 54],
    min: 6,
    max: 18,
    start: 12,
    turn: 0,
    work: 1.3,
    steps: twig(),
  },
  {
    id: "pin",
    name: "Safety pin",
    style: "fine",
    box: [100, 30],
    min: 4,
    max: 12,
    start: 7,
    turn: -14,
    work: 0.7,
    steps: [
      line(
        "wire",
        "M32,-8L-36,-8C-46,-8 -50,-2 -48,3C-46,8 -38,8 -37,2C-36,-3 -43,-4 -44,1C-44,6 -38,8 -32,8L34,8",
      ),
      line("cap", "M32,-13L38,-13C54,-13 54,13 38,13L32,13C27,13 27,3 32,3L37,3L37,-3L32,-3Z"),
    ],
  },
  {
    id: "thread",
    name: "Loose thread",
    style: "fine",
    box: [100, 56],
    min: 6,
    max: 16,
    start: 11,
    turn: 0,
    work: 0.9,
    steps: [
      line("needle", "M50,-28C34,-18 16,-6 3,5C0,8 -3,6 -1,3C10,-9 30,-20 50,-28Z"),
      line("eye", "M1,3L7,-2"),
      line(
        "thread",
        "M4,1C-4,-14 -20,-26 -26,-14C-32,0 -8,6 -10,16C-12,28 -34,24 -32,12C-30,0 -46,-4 -50,8C-52,20 -44,28 -36,28",
      ),
    ],
  },
  {
    id: "pear",
    name: "Pear",
    style: "black",
    box: [62, 100],
    min: 4,
    max: 11,
    start: 7,
    turn: 0,
    work: 2.2,
    steps: [
      line("stalk", "M0,-28C0,-36 2,-43 6,-49"),
      fill("leaf", "M3,-37C10,-48 22,-49 31,-44C26,-34 14,-31 3,-37Z", 16, -41, 8),
      fill(
        "body",
        "M0,-29C8,-29 11,-22 12,-14C14,-2 31,4 31,24C31,42 16,50 0,50C-16,50 -31,42 -31,24C-31,4 -14,-2 -12,-14C-11,-22 -8,-29 0,-29ZM-10,2C-19,8 -25,15 -24,26C-20,18 -15,10 -10,2Z",
        0,
        22,
        24,
      ),
    ],
  },
  {
    id: "tulip",
    name: "Tulip",
    style: "black",
    box: [56, 100],
    min: 5,
    max: 14,
    start: 8,
    turn: 0,
    work: 1.8,
    steps: [
      line("stem", "M0,-6C1,14 1,32 0,50"),
      fill("mid", "M0,-50C9,-39 11,-24 0,-9C-11,-24 -9,-39 0,-50Z", 0, -30, 8),
      fill("right", "M3,-7C14,-20 15,-34 11,-46C27,-38 26,-12 3,-7Z", 14, -24, 7),
      fill("left", "M-3,-7C-14,-20 -15,-34 -11,-46C-27,-38 -26,-12 -3,-7Z", -14, -24, 7),
      fill("leaf", "M2,48C3,26 12,10 28,2C29,24 18,42 2,48Z", 15, 26, 10),
      fill("low", "M-2,48C-4,32 -12,20 -25,14C-25,32 -16,44 -2,48Z", -13, 32, 8),
    ],
  },
  {
    id: "snake",
    name: "Slow snake",
    style: "black",
    box: [100, 34],
    min: 8,
    max: 20,
    start: 14,
    turn: 0,
    work: 1.7,
    steps: snake(),
  },
  {
    id: "hills",
    name: "Low moon",
    style: "black",
    box: [100, 100],
    min: 4,
    max: 10,
    start: 6,
    turn: 0,
    work: 2.6,
    steps: [
      line("ring", "M-49,0A49,49 0 0 1 49,0A49,49 0 0 1 -49,0"),
      fill("moon", "M4,-15A13,13 0 0 1 30,-15A13,13 0 0 1 4,-15Z", 17, -15, 10),
      fill(
        "back",
        "M-43,-3C-34,-14 -24,-17 -14,-8C-4,1 6,10 20,9C4,9 -8,14 -20,17C-30,19 -38,16 -43.6,8Z",
        -24,
        4,
        14,
      ),
      fill(
        "front",
        "M-41.6,17C-28,24 -14,20 0,15C14,10 30,8 43.4,8C40,30 22,44 0,44C-20,44 -36,33 -41.6,17Z",
        0,
        28,
        26,
      ),
    ],
  },
  {
    id: "moon",
    name: "Full moon",
    style: "dots",
    box: [88, 88],
    min: 5,
    max: 11,
    start: 7,
    turn: 0,
    work: 2.8,
    steps: moon(),
  },
  {
    id: "ridge",
    name: "Three peaks",
    style: "dots",
    box: [100, 64],
    min: 6,
    max: 16,
    start: 10,
    turn: 0,
    work: 2,
    steps: ridge(),
  },
  {
    id: "urchin",
    name: "Sea urchin",
    style: "dots",
    box: [96, 96],
    min: 4,
    max: 11,
    start: 7,
    turn: 0,
    work: 2.1,
    steps: urchin(),
  },
  {
    id: "mushroom",
    name: "Mushroom",
    style: "dots",
    box: [80, 98],
    min: 5,
    max: 11,
    start: 7,
    turn: 0,
    work: 2.4,
    steps: mushroom(),
  },
];

export const byId = (id: string) => DRAWINGS.find((d) => d.id === id) ?? DRAWINGS[0];

export const ARTISTS: Record<
  Style,
  { name: string; first: string; style: string; rate: number; days: string; about: string }
> = {
  fine: {
    name: "Anahit Sarkis",
    first: "Anahit",
    style: "Fine line",
    rate: 110,
    days: "Tue, Wed, Fri, Sat",
    about: "One thin needle and a very steady wrist. She will talk you out of tiny lettering.",
  },
  black: {
    name: "Lupe Moreau",
    first: "Lupe",
    style: "Black work",
    rate: 100,
    days: "Wed, Thu, Fri, Sat",
    about: "Solid shapes you can read from across the road. Also the person for cover-ups.",
  },
  dots: {
    name: "Eero Baptiste",
    first: "Eero",
    style: "Dots",
    rate: 120,
    days: "Tue, Thu, Fri",
    about: "Shade made from single dots, placed one by one. Slow, quiet, worth a podcast.",
  },
};

export const LEAST = 90;
export const DEPOSIT = 50;

/** Setting up takes half an hour; the needle time grows a little slower than the area. */
export function hoursFor(d: Drawing, cm: number) {
  return Math.max(1, Math.round((0.5 + d.work * (cm / 10) ** 1.5) * 2) / 2);
}

export function priceFor(d: Drawing, cm: number) {
  return Math.max(LEAST, hoursFor(d, cm) * ARTISTS[d.style].rate);
}

export const TONES = [
  { name: "Porcelain", skin: "#f1d6c4", shade: "#dfbba4", ink: "#1a2140" },
  { name: "Sand", skin: "#dcb08f", shade: "#c39472", ink: "#171d38" },
  { name: "Honey", skin: "#bd8a65", shade: "#a27150", ink: "#12172e" },
  { name: "Chestnut", skin: "#93644a", shade: "#7a5039", ink: "#0c1021" },
  { name: "Umber", skin: "#6d4736", shade: "#573629", ink: "#070a16" },
];
