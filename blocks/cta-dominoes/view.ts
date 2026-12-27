import type { Piece, Scene } from "./row";

/** Turns the row into flat shapes, back to front. The still (SVG) and the canvas share it. */

export type Pt = [number, number];
export type Shape = { fill: string; pts: Pt[]; soft?: boolean };
type V = [number, number, number];

export function camera(sc: Scene) {
  const c = Math.cos(sc.tilt);
  const s = Math.sin(sc.tilt);
  const f = sc.px * sc.far;
  return (x: number, y: number, z: number): Pt => {
    const k = f / (sc.far + z * c - y * s);
    return [sc.at[0] + x * k, sc.at[1] - (y * c + z * s) * k];
  };
}

const tones = {
  white: ["#ffffff", "#dfe6ff", "#a9b8f4"],
  coral: ["#ff7f6b", "#f96552", "#c93f3b"],
  lemon: ["#fff27a", "#ffe94a", "#d9b91c"],
} as const;
const ink = { white: "#1c36b8", coral: "#7d1320", lemon: "#17246b" };

/** Corner of a piece: a along the fall (-d to 0), b up (0 to h), n sideways. */
const place = (p: Piece, angle: number) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return (a: number, b: number, n: number): V => {
    const along = a * c + b * s;
    return [p.x + p.tx * along - p.tz * n, p.y + b * c - a * s, p.z + p.tz * along + p.tx * n];
  };
};

const area = (q: Pt[]) => {
  let a = 0;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    const [u, v] = q[(i + 1) % q.length];
    a += x * v - u * y;
  }
  return a / 2;
};

function hull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Pt[]) => {
    const h: Pt[] = [];
    for (const q of list) {
      while (h.length > 1) {
        const [a, b] = [h[h.length - 2], h[h.length - 1]];
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        h.pop();
      }
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half(p.reverse())];
}

/** Dots of one half: one in the middle, two across, three across with the middle. */
const dots: Pt[][] = [
  [],
  [[0, 0]],
  [
    [-1, 1],
    [1, -1],
  ],
  [
    [-1, 1],
    [0, 0],
    [1, -1],
  ],
];

/** The broad face you see: the back while it stands before you, on top once it is down. */
export function face(sc: Scene, p: Piece, angle: number, a = -p.d) {
  const at = place(p, angle);
  const cam = camera(sc);
  return (b: number, n: number) => cam(...at(a, b, n));
}

export function shadows(sc: Scene, angle: ArrayLike<number>, skip: number): Pt[][] {
  const cam = camera(sc);
  return sc.pieces.flatMap((p, i) => {
    if (i === skip) return [];
    const at = place(p, angle[i]);
    const pts: Pt[] = [];
    for (const a of [-p.d, 0])
      for (const b of [0, p.h])
        for (const n of [-p.w / 2, p.w / 2]) {
          const [x, y, z] = at(a, b, n);
          const up = Math.max(0, y - p.y);
          pts.push(cam(x + up * 0.62, p.y, z + up * 0.34));
        }
    return [hull(pts)];
  });
}

export function floor(sc: Scene): Shape[] {
  const cam = camera(sc);
  const [x0, z0, x1, z1] = sc.floor;
  const h = sc.step;
  return [
    {
      fill: "var(--dom-riser)",
      pts: [cam(x0, 0, z0), cam(x0, h, z0), cam(x0, h, z1), cam(x0, 0, z1)],
    },
    {
      fill: "var(--dom-riser)",
      pts: [cam(x0, 0, z0), cam(x1, 0, z0), cam(x1, h, z0), cam(x0, h, z0)],
    },
    {
      fill: "var(--dom-floor)",
      pts: [cam(x0, h, z0), cam(x1, h, z0), cam(x1, h, z1), cam(x0, h, z1)],
    },
  ];
}

export function pieces(sc: Scene, angle: ArrayLike<number>, skip: number): Shape[][] {
  const cam = camera(sc);
  const order = sc.pieces
    .map((p, i) => ({ i, far: p.z + p.tz * Math.sin(angle[i]) * p.h * 0.5 - p.y * 0.2 }))
    .sort((a, b) => b.far - a.far);
  const out: Shape[][] = [];
  for (const { i } of order) {
    if (i === skip) continue;
    const p = sc.pieces[i];
    const at = place(p, angle[i]);
    const tone = tones[p.tone];
    const w = p.w / 2;
    const { d, h } = p;
    const list: Shape[] = [];
    const s = Math.sin(angle[i]);
    const c = Math.cos(angle[i]);
    // Light from above, a little from the left and the front.
    const lit = (x: number, y: number, z: number) => {
      const v = y * 0.8 - x * 0.3 - z * 0.5;
      return v > 0.62 ? tone[0] : v > 0.1 ? tone[1] : tone[2];
    };
    const quad = (q: V[], nx: number, ny: number, nz: number) => {
      const pts = q.map((v) => cam(...v));
      if (area(pts) < 0.4) return false;
      list.push({ fill: lit(nx, ny, nz), pts });
      return true;
    };
    const { tx, tz } = p;
    // Ends and edges first, broad faces last, so the pips lie on top.
    quad([at(-d, h, -w), at(-d, h, w), at(0, h, w), at(0, h, -w)], tx * s, c, tz * s);
    quad([at(-d, 0, w), at(-d, 0, -w), at(0, 0, -w), at(0, 0, w)], -tx * s, -c, -tz * s);
    quad([at(-d, 0, w), at(0, 0, w), at(0, h, w), at(-d, h, w)], -tz, 0, tx);
    quad([at(0, 0, -w), at(-d, 0, -w), at(-d, h, -w), at(0, h, -w)], tz, 0, -tx);
    const back = quad(
      [at(-d, 0, -w), at(-d, 0, w), at(-d, h, w), at(-d, h, -w)],
      -tx * c,
      s,
      -tz * c,
    );
    const front = quad([at(0, 0, w), at(0, 0, -w), at(0, h, -w), at(0, h, w)], tx * c, -s, tz * c);
    if ((back || front) && (p.pips[0] || p.pips[1])) {
      const a = back ? -d : 0;
      const big = p.tone === "lemon";
      const wide = p.w > 0.6 && !big;
      const r = big ? 0.19 : 0.072;
      const spread = big ? 0.5 : 0.13;
      const line = big ? 0.02 : 0.013;
      const fill = ink[p.tone];
      const spot = (b: number, n: number) => {
        const pts: Pt[] = [];
        const round = big ? 28 : 10;
        for (let k = 0; k < round; k++) {
          const t = (k / round) * Math.PI * 2;
          pts.push(cam(...at(a, b + Math.sin(t) * r, n + Math.cos(t) * r)));
        }
        if (Math.abs(area(pts)) > 0.5) list.push({ fill, pts, soft: true });
      };
      p.pips.forEach((count, half) => {
        for (const [u, v] of dots[count]) {
          // The large one lies on its side: its halves are left and right.
          if (big) spot(h / 2 + v * spread, (half ? 1 : -1) * w * 0.5 + u * spread * 0.8);
          else spot(h * (half ? 0.74 : 0.26) + v * spread, u * (wide ? 0.3 : spread));
        }
      });
      const cut = big
        ? [at(a, 0.3, -line), at(a, 0.3, line), at(a, h - 0.3, line), at(a, h - 0.3, -line)]
        : [
            at(a, h / 2 - line, -w * 0.72),
            at(a, h / 2 - line, w * 0.72),
            at(a, h / 2 + line, w * 0.72),
            at(a, h / 2 + line, -w * 0.72),
          ];
      list.push({ fill, pts: cut.map((v) => cam(...v)), soft: true });
    }
    out.push(list);
  }
  return out;
}

/** matrix3d that lays a w by h box, origin top left, on four corners (tl, tr, br, bl). */
export function onto(w: number, h: number, q: Pt[]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const [dx1, dx2, sx] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3];
  const [dy1, dy2, sy] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3];
  const det = dx1 * dy2 - dx2 * dy1 || 1e-6;
  const g = (sx * dy2 - dx2 * sy) / det;
  const k = (dx1 * sy - sx * dy1) / det;
  const m = [
    (x1 - x0 + g * x1) / w,
    (y1 - y0 + g * y1) / w,
    0,
    g / w,
    (x3 - x0 + k * x3) / h,
    (y3 - y0 + k * y3) / h,
    0,
    k / h,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ];
  return `matrix3d(${m.map((v) => v.toFixed(7)).join(",")})`;
}
