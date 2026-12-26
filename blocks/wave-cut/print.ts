import {
  at,
  type Cut,
  carve,
  crest,
  dice,
  type Frame,
  frameOf,
  lens,
  type Point,
  ridge,
  type Swell,
  slope,
  swells,
} from "./sea";

/* The eight blocks, back to front. A block is a list of flat shapes; the canvas and the drawn still both print them. */

export type Hour = "dawn" | "noon" | "dusk";
export type Inks = {
  wash: string;
  sky: string;
  cloud: string;
  far: string;
  back: string;
  front: string;
  shade: string;
  key: string;
  sail: string;
};

export const inks: Record<Hour, Inks> = {
  dawn: {
    wash: "#fbd3b4",
    sky: "#f0703a",
    cloud: "#f39a72",
    far: "#b4dad1",
    back: "#54aaa2",
    front: "#17707a",
    shade: "#2f8089",
    key: "#0c3341",
    sail: "#ee6a35",
  },
  noon: {
    wash: "#e4f1ea",
    sky: "#58aee0",
    cloud: "#b5dcea",
    far: "#a5ddd2",
    back: "#2fa79f",
    front: "#0b6a86",
    shade: "#2a7f97",
    key: "#0b2f45",
    sail: "#f2b632",
  },
  dusk: {
    wash: "#fbcfae",
    sky: "#c97f9c",
    cloud: "#e09a93",
    far: "#bccbd6",
    back: "#6d92b0",
    front: "#2f4c80",
    shade: "#4c659a",
    key: "#1a2244",
    sail: "#e8604f",
  },
};

export const blocks = [
  { name: "First light", ink: "wash" },
  { name: "Upper sky", ink: "sky" },
  { name: "Cloud", ink: "cloud" },
  { name: "Far water", ink: "far" },
  { name: "Back swell", ink: "back" },
  { name: "Front swell", ink: "front" },
  { name: "Hollows", ink: "shade" },
  { name: "Boat", ink: "key" },
] as const satisfies { name: string; ink: keyof Inks }[];

/** `fade` is the hand wiped gradient: strength at the top, at the middle stop and at the foot. */
export type Shape = {
  ink: keyof Inks | "paper";
  paths: Point[][];
  fade?: { y0: number; y1: number; from: number; to: number };
  hole?: boolean;
};

export type Plan = {
  frame: Frame;
  foam: Cut[];
  dark: Cut[];
  backFoam: Cut[];
  backDark: Cut[];
  far: { x: number; y: number; long: number; fat: number }[];
};

export function plan(w: number, h: number): Plan {
  const frame = frameOf(w, h);
  const deep = h - frame.horizon;
  const unit = 0.07 * w + 0.1 * h;
  const r = dice(11);
  const far = Array.from({ length: Math.round(w / 34) }, (_, i) => {
    const t = r();
    return {
      x: ((i + r()) / Math.round(w / 34)) * w,
      y: frame.horizon + deep * (0.03 + 0.24 * t ** 1.3),
      long: unit * (0.18 + 0.9 * r() * (0.35 + t)),
      fat: deep * (0.004 + 0.009 * t),
    };
  });
  return {
    frame,
    far,
    foam: carve(5, w, deep * 0.78, unit, 15),
    dark: carve(29, w, deep * 0.9, unit * 1.25, 11),
    backFoam: carve(3, w, deep * 0.46, unit * 0.72, 9),
    backDark: carve(17, w, deep * 0.5, unit * 0.9, 7),
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const disc = (x: number, y: number, r: number): Point[] =>
  Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

/** A bar of cloud: flat below, long points at both ends. */
const bar = (x: number, y: number, long: number, fat: number): Point[] => {
  const out: Point[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    out.push([
      x + t * long,
      y - fat * Math.sin(Math.PI * t) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 9)),
    ]);
  }
  for (let i = 24; i >= 0; i--) {
    const t = i / 24;
    out.push([x + t * long, y + fat * 0.22 * Math.sin(Math.PI * t)]);
  }
  return out;
};

const suns: Record<Hour, { x: number; y: number; r: number }> = {
  dawn: { x: 0.92, y: -0.088, r: 0.06 },
  noon: { x: 0.645, y: -0.325, r: 0.05 },
  dusk: { x: 0.2, y: -0.066, r: 0.056 },
};

/** Water between a surface and a depth, on the side the wave leans to. */
function hollow(s: Swell, w: number, phase: number, lee: number, depth: number): Point[][] {
  const out: Point[][] = [];
  let top: Point[] = [];
  let low: Point[] = [];
  const over = s.parts[0].a * 1.6 + 20;
  const close = () => {
    if (top.length > 2) out.push(top.concat(low.reverse()));
    top = [];
    low = [];
  };
  for (let x = -over; x <= w + over; x += 14) {
    const lean = slope(s, x, phase) * lee;
    if (lean <= 0) {
      close();
      continue;
    }
    top.push(at(s, x, 0, phase));
    low.push(at(s, x, depth * lean ** 1.3, phase));
  }
  close();
  return out;
}

export type Weather = { phase: number; wind: number; lean: number; hour: Hour };

export function press(p: Plan, { phase, wind, lean, hour }: Weather): Shape[][] {
  const { w, h, horizon } = p.frame;
  const deep = h - horizon;
  const { back, front } = swells(p.frame, wind);
  /* Passes smoothly through nothing when the wind goes round. */
  const side = Math.max(-1, Math.min(1, lean * 1.5));
  const strong = Math.min(1, Math.abs(wind));
  const trap = 1.5;
  const sun = suns[hour];
  const sr = sun.r * (0.45 * w + 0.55 * h) * 0.8;
  const sunAt: Point[] = disc(Math.min(w * sun.x, w - sr * 1.8), horizon + h * sun.y, sr);

  const backTop = ridge(back, w, phase);
  const frontTop = ridge(front, w, phase);
  const down = (l: Point[], y: number): Point[] => l.map(([a, b]) => [a, b + y]);

  const box = (y0: number, y1: number): Point[] => [
    [0, y0],
    [w, y0],
    [w, y1],
    [0, y1],
  ];

  /* The boat: it floats on the back swell and leans with the wind. */
  const size = 0.066 * w + 0.1 * h;
  const bx = w * (w < h ? 0.6 : 0.545);
  const [fx, fy] = at(back, bx, 0, phase);
  const [ax, ay] = at(back, bx - size * 0.35, 0, phase);
  const [cx, cy] = at(back, bx + size * 0.35, 0, phase);
  const tilt = Math.atan2(cy - ay, cx - ax) * 0.8 + lean * 0.15 * (0.4 + strong);
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const put = (x: number, y: number): Point => {
    const a = x * size;
    const b = y * size;
    return [fx + a * cos - b * sin, fy + size * 0.03 + a * sin + b * cos];
  };
  const curve = (from: Point, bend: Point, to: Point, n = 10): Point[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const u = 1 - t;
      return [
        u * u * from[0] + 2 * u * t * bend[0] + t * t * to[0],
        u * u * from[1] + 2 * u * t * bend[1] + t * t * to[1],
      ];
    });
  const on = (l: Point[]) => l.map(([x, y]) => put(x, y));
  /* She beats to windward, so the boom lies on the side the wind blows to. */
  const boom = -lean;
  const full = 0.6 + 0.4 * strong;
  const main = on([
    ...curve([0.015 * boom, -1.02], [-0.33 * boom * full, -0.66], [-0.46 * boom, -0.17]),
    ...curve([-0.46 * boom, -0.17], [-0.2 * boom, -0.125], [-0.012 * boom, -0.15]),
  ]);
  const jib = on([
    ...curve([0.03 * boom, -0.9], [0.14 * boom * full, -0.42], [0.09 * boom, -0.13]),
    ...curve([0.09 * boom, -0.13], [0.26 * boom, -0.1], [0.42 * boom, -0.1]),
  ]);
  /* A coloured panel across the foot of the main sail. */
  const band = on([
    [-0.017 * boom, -0.4],
    ...curve(
      [-0.352 * boom * (0.92 + 0.08 * full), -0.4],
      [-0.415 * boom, -0.28],
      [-0.46 * boom, -0.17],
      5,
    ),
    ...curve([-0.46 * boom, -0.17], [-0.2 * boom, -0.125], [-0.012 * boom, -0.15], 5),
  ]);
  const hull = on([
    ...curve([-0.4, -0.085], [0, -0.03], [0.4, -0.095]),
    ...curve([0.4, -0.095], [0.27, 0.07], [0.06, 0.075]),
    ...curve([0.06, 0.075], [-0.3, 0.075], [-0.4, -0.085]),
  ]);
  const mast = on([
    [-0.009, -1.05],
    [0.009, -1.05],
    [0.012, -0.06],
    [-0.012, -0.06],
  ]);

  const cloudy = (list: [number, number, number, number][]) =>
    list.map(([x, y, l, f]) => bar(w * x, horizon - h * y, l * (0.72 * w + 0.3 * h), h * f));

  /* White cuts swell on the crest and thin out in the trough: that is all the foam there is. */
  const whites = (s: Swell, cuts: Cut[], fat: number, reach: number) =>
    cuts.flatMap((c) => {
      const up = crest(s, c.x, phase);
      const near = 1 - smooth(0, reach, c.d);
      const f = fat * c.fat * (0.16 + (0.5 + 0.9 * strong) * near * smooth(-0.1, 1, up));
      return f > 0.45 ? [lens(s, c, f, phase)] : [];
    });
  const darks = (s: Swell, cuts: Cut[], fat: number) =>
    cuts.flatMap((c) => {
      const f = fat * c.fat * (0.35 + 0.65 * smooth(-0.6, 0.9, slope(s, c.x, phase) * side));
      return f > 0.45 ? [lens(s, c, f, phase)] : [];
    });

  /* The white lip along the crest of the front swell. */
  const lip = (s: Swell, fat: number): Point[][] => {
    const out: Point[][] = [];
    let top: Point[] = [];
    let low: Point[] = [];
    const over = s.parts[0].a * 1.6 + 20;
    const close = () => {
      if (top.length > 2) out.push(top.concat(low.reverse()));
      top = [];
      low = [];
    };
    for (let x = -over; x <= w + over; x += 7) {
      const up = smooth(
        0.35 - 0.25 * strong,
        1,
        crest(s, x, phase) + 0.25 * side * slope(s, x, phase),
      );
      if (up <= 0.001) {
        close();
        continue;
      }
      const u = x / (0.07 * w + 0.1 * h);
      const teeth = Math.abs(Math.sin(u * 5.3) * 0.6 + Math.sin(u * 12.7 + 1) * 0.4) ** 1.7;
      top.push(at(s, x, -fat * 0.12 * up, phase));
      low.push(at(s, x, fat * up * (0.32 + 0.9 * teeth), phase));
    }
    close();
    return out;
  };

  const last = (l: Point[]) =>
    l.concat([
      [w + 400, h],
      [-400, h],
    ]);

  return [
    [
      {
        ink: "wash",
        paths: [box(0, horizon + trap), sunAt],
        hole: true,
        fade: { y0: 0, y1: horizon, from: 0.25, to: 1 },
      },
    ],
    [
      {
        ink: "sky",
        paths: [box(0, horizon * 0.98), ...(hour === "noon" ? [sunAt] : [])],
        hole: true,
        fade: { y0: 0, y1: horizon * 0.94, from: 1, to: 0 },
      },
    ],
    [
      {
        ink: "cloud",
        paths:
          hour === "noon"
            ? cloudy([
                [0.02, 0.05, 0.34, 0.03],
                [0.24, 0.1, 0.24, 0.022],
                [0.56, 0.055, 0.5, 0.034],
                [0.7, 0.16, 0.3, 0.02],
              ])
            : hour === "dusk"
              ? cloudy([
                  [-0.08, 0.13, 0.42, 0.018],
                  [0.1, 0.055, 0.34, 0.02],
                  [0.5, 0.085, 0.62, 0.03],
                  [0.62, 0.17, 0.3, 0.014],
                ])
              : cloudy([
                  [-0.1, 0.07, 0.4, 0.024],
                  [0.29, 0.075, 0.24, 0.012],
                  [0.56, 0.1, 0.56, 0.026],
                  [0.5, 0.036, 0.3, 0.012],
                ]),
      },
    ],
    [
      {
        ink: "far",
        paths: [[[0, horizon], [w, horizon], ...down(backTop, trap).reverse()]],
        fade: { y0: horizon, y1: horizon + deep * 0.25, from: 1, to: 0.72 },
      },
      {
        ink: "paper",
        paths: p.far.map((c) =>
          bar(
            c.x - c.long / 2 + (crest(back, c.x, phase * 1.7) * deep) / 40,
            c.y,
            c.long,
            c.fat * 1.3,
          ),
        ),
      },
    ],
    [
      {
        ink: "back",
        paths: [backTop.concat(down(frontTop, trap).reverse())],
        fade: { y0: back.y - back.parts[0].a, y1: horizon + deep * 0.72, from: 1, to: 0.62 },
      },
      { ink: "paper", paths: whites(back, p.backFoam, deep * 0.026, deep * 0.16) },
      { ink: "paper", paths: [main, jib] },
    ],
    [
      {
        ink: "front",
        paths: [last(frontTop)],
        fade: { y0: front.y - front.parts[0].a, y1: h, from: 0.86, to: 1 },
      },
      { ink: "paper", paths: whites(front, p.foam, deep * 0.05, deep * 0.4) },
      { ink: "paper", paths: lip(front, deep * 0.085) },
    ],
    [
      {
        ink: "shade",
        paths: hollow(back, w, phase, side, deep * 0.15),
        fade: { y0: 0, y1: h, from: 0.55, to: 0.55 },
      },
      { ink: "shade", paths: darks(back, p.backDark, deep * 0.012) },
      { ink: "shade", paths: hollow(front, w, phase, side, deep * 0.3) },
      { ink: "key", paths: darks(front, p.dark, deep * 0.017) },
    ],
    [
      { ink: "sail", paths: [band] },
      { ink: "key", paths: [hull, mast] },
    ],
  ];
}
