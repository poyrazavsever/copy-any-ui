import { ORDER } from "./teeth";

/**
 * Lays twenty teeth around a soft oval. Runs on the server only: the page passes the finished
 * numbers down, so every browser draws exactly the same mouth.
 */
type Placed = {
  /** Box of the tooth in percent of the mouth, turned so that its crown points inward. */
  left: number;
  top: number;
  width: number;
  height: number;
  turn: number;
  box: string;
  path: string;
  /** Middle of the visible crown, in percent of the box. */
  middle: number;
  /** Where on the way around (0 to 1) the brush meets this tooth. */
  at: number;
};
export type Mouth = {
  width: number;
  height: number;
  outer: string;
  gum: string;
  teeth: Placed[];
  /** The way of the brush: x, y and angle, evenly spaced. */
  way: [number, number, number][];
  brush: number;
};

const WIDTHS = {
  upper: { back: 8.6, molar: 7.7, canine: 6.7, side: 6, front: 7.4 },
  lower: { back: 9.2, molar: 8, canine: 6.3, side: 5.8, front: 5.7 },
};
const LENGTHS = { back: 0.8, molar: 0.84, canine: 1.06, side: 0.94, front: 1 };

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

function crown(kind: (typeof ORDER)[number], w: number, h: number) {
  const p = (x: number, y: number) => `${r1(x * w)} ${r1(y * h)}`;
  const down = `M${p(0.1, 0)}C${p(0.08, 0.3)} ${p(0, 0.42)} ${p(0, 0.66)}`;
  const up = `C${p(1, 0.42)} ${p(0.92, 0.3)} ${p(0.9, 0)}Z`;
  const edge = {
    front: `C${p(0, 0.92)} ${p(0.08, 1)} ${p(0.26, 1)}L${p(0.74, 1)}C${p(0.92, 1)} ${p(1, 0.92)} ${p(1, 0.66)}`,
    side: `C${p(0, 0.9)} ${p(0.16, 1)} ${p(0.4, 1)}L${p(0.6, 1)}C${p(0.84, 1)} ${p(1, 0.9)} ${p(1, 0.66)}`,
    canine: `C${p(0, 0.84)} ${p(0.26, 0.93)} ${p(0.38, 0.98)}Q${p(0.5, 1.03)} ${p(0.62, 0.98)}C${p(0.74, 0.93)} ${p(1, 0.84)} ${p(1, 0.66)}`,
    molar: `C${p(0, 0.9)} ${p(0.1, 1)} ${p(0.25, 1)}C${p(0.38, 1)} ${p(0.42, 0.92)} ${p(0.5, 0.92)}C${p(0.58, 0.92)} ${p(0.62, 1)} ${p(0.75, 1)}C${p(0.9, 1)} ${p(1, 0.9)} ${p(1, 0.66)}`,
    back: `C${p(0, 0.9)} ${p(0.08, 0.99)} ${p(0.18, 0.99)}C${p(0.28, 0.99)} ${p(0.28, 0.93)} ${p(0.35, 0.93)}C${p(0.42, 0.93)} ${p(0.42, 1)} ${p(0.5, 1)}C${p(0.58, 1)} ${p(0.58, 0.93)} ${p(0.65, 0.93)}C${p(0.72, 0.93)} ${p(0.72, 0.99)} ${p(0.82, 0.99)}C${p(0.92, 0.99)} ${p(1, 0.9)} ${p(1, 0.66)}`,
  }[kind];
  return down + edge + up;
}

export function buildMouth(options: {
  width: number;
  height: number;
  /** 2 is an oval, higher is squarer. */
  soft: number;
  gum: number;
  tooth: number;
  gap: number;
  corner: number;
  brush: number;
}): Mouth {
  const { width, height, soft, gum, tooth, gap, corner, brush } = options;
  const N = 2400;

  /** Walks clockwise from the left corner of the mouth, `inset` inside the outer edge. */
  const curve = (inset: number) => {
    const points = Array.from({ length: N + 1 }, (_, i) => {
      const a = Math.PI + (i / N) * Math.PI * 2;
      const bend = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / soft);
      return [
        width / 2 + (width / 2 - inset) * bend(Math.cos(a)),
        height / 2 + (height / 2 - inset) * bend(Math.sin(a)),
      ];
    });
    const sums = [0];
    for (let i = 1; i <= N; i++) {
      const [x, y] = points[i];
      const [px, py] = points[i - 1];
      sums.push(sums[i - 1] + Math.hypot(x - px, y - py));
    }
    const at = (length: number) => {
      const s = (length + sums[N]) % sums[N];
      let i = sums.findIndex((v) => v >= s);
      i = Math.min(N - 8, Math.max(8, i));
      const part = Math.max(0, Math.min(1, (s - sums[i - 1]) / (sums[i] - sums[i - 1])));
      const near = s < sums[8] || s > sums[N - 8];
      const [x, y] = near
        ? points[0]
        : points[i].map((v, k) => points[i - 1][k] + (v - points[i - 1][k]) * part);
      const dx = near ? 0 : points[i + 7][0] - points[i - 8][0];
      const dy = near ? -1 : points[i + 7][1] - points[i - 8][1];
      const d = Math.hypot(dx, dy);
      return { x, y, nx: -dy / d, ny: dx / d };
    };
    return { points, total: sums[N], at };
  };

  const line = gum + tooth * 0.45;
  const middle = curve(line);
  const half = middle.total / 2;
  const under = gum * 0.62;
  const teeth: Placed[] = [];
  const notches: number[] = [];
  for (const row of ["upper", "lower"] as const) {
    const sum = ORDER.reduce((all, kind) => all + WIDTHS[row][kind], 0);
    const unit = (half - corner * 2) / sum;
    let s = (row === "upper" ? 0 : half) + corner;
    for (const kind of ORDER) {
      const room = WIDTHS[row][kind] * unit;
      const w = room - gap;
      const h = under + tooth * LENGTHS[kind];
      const { x, y, nx, ny } = middle.at(s + room / 2);
      const shift = h / 2 - under - tooth * 0.45;
      teeth.push({
        left: r2(((x + nx * shift - w / 2) / width) * 100),
        top: r2(((y + ny * shift - h / 2) / height) * 100),
        width: r2((w / width) * 100),
        height: r2((h / height) * 100),
        turn: r1((Math.atan2(-nx, ny) * 180) / Math.PI),
        box: `0 0 ${r1(w)} ${r1(h)}`,
        path: crown(kind, w, h),
        middle: r1(((under + (h - under) * 0.5) / h) * 100),
        at: r2(((s + room / 2) / middle.total) * 100) / 100,
      });
      notches.push(s);
      s += room;
    }
    notches.push(s);
  }

  // The gum line: a small tip between every two teeth, a shallow bow above each one.
  const inward = (s: number, depth: number) => {
    const { x, y, nx, ny } = middle.at(s);
    const back = tooth * 0.45 - depth;
    return [x - nx * back, y - ny * back];
  };
  let inner = "";
  notches.forEach((s, i) => {
    const next = i === notches.length - 1 ? middle.total + notches[0] : notches[i + 1];
    const from = inward(s, tooth * 0.13);
    const to = inward(next, tooth * 0.13);
    const top = inward((s + next) / 2, -tooth * 0.03);
    const pull = top.map((v, k) => 2 * v - (from[k] + to[k]) / 2);
    inner += i === 0 ? `M${from.map(r1).join(" ")}` : "";
    inner += `Q${pull.map(r1).join(" ")} ${to.map(r1).join(" ")}`;
  });
  const outer = `M${curve(0)
    .points.filter((_, i) => i % 20 === 0 && i < N)
    .map((p) => p.map(r1).join(" "))
    .join("L")}Z`;

  const path = curve(gum + tooth * 0.74);
  let last = -90;
  const way = Array.from({ length: 73 }, (_, i): [number, number, number] => {
    const { x, y, nx, ny } = path.at((path.total * i) / 72);
    let turn = (Math.atan2(-nx, ny) * 180) / Math.PI;
    while (turn < last - 180) turn += 360;
    last = turn;
    return [r1(x), r1(y), r1(turn)];
  });

  return { width, height, outer, gum: `${outer}${inner}Z`, teeth, way, brush };
}

export const WIDE = buildMouth({
  width: 1360,
  height: 660,
  soft: 2.35,
  gum: 40,
  tooth: 104,
  gap: 5,
  corner: 38,
  brush: 0.9,
});
export const TALL = buildMouth({
  width: 374,
  height: 600,
  soft: 2.5,
  gum: 19,
  tooth: 48,
  gap: 2.5,
  corner: 14,
  brush: 0.44,
});
export const ROUND = buildMouth({
  width: 600,
  height: 600,
  soft: 2,
  gum: 26,
  tooth: 82,
  gap: 4,
  corner: 22,
  brush: 0.66,
});
