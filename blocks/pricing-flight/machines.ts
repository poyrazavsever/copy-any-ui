/**
 * The five flying machines. Each one is ten flat shapes in the same order, so any machine can turn
 * into any other: every shape is walked into the same number of points, and points only travel.
 * Paths use absolute M, L, C and Z. A shape a machine does not need is a dot behind its body.
 */

export type Point = [number, number];
type Shape = [path: string, fill: string];

const round = (x: number, y: number, rx: number, ry = rx) => {
  const kx = rx * 0.5523;
  const ky = ry * 0.5523;
  return `M${x} ${y - ry} C${x + kx} ${y - ry} ${x + rx} ${y - ky} ${x + rx} ${y} C${x + rx} ${y + ky} ${x + kx} ${y + ry} ${x} ${y + ry} C${x - kx} ${y + ry} ${x - rx} ${y + ky} ${x - rx} ${y} C${x - rx} ${y - ky} ${x - kx} ${y - ry} ${x} ${y - ry}Z`;
};

const dot = (x: number, y: number, fill: string): Shape => [
  `M${x} ${y} L${x + 0.1} ${y} L${x} ${y + 0.1}Z`,
  fill,
];

const drawings: { turn: number; shapes: Shape[] }[] = [
  {
    turn: 0,
    shapes: [
      dot(120, 130, "#c3cedb"),
      dot(130, 140, "#c3cedb"),
      dot(150, 150, "#c3cedb"),
      ["M24 104 L296 44 L112 142Z", "#e9eef4"],
      ["M112 142 L296 44 L130 206Z", "#8fa0b3"],
      ["M130 206 L296 44 L166 164Z", "#b4c1cf"],
      ["M154 156 L296 44 L236 202Z", "#dbe2ea"],
      dot(180, 120, "#dbe2ea"),
      dot(190, 120, "#dbe2ea"),
      dot(200, 110, "#dbe2ea"),
    ],
  },
  {
    turn: 0,
    shapes: [
      ["M126 170 L130 170 L146 208 L142 208Z", "#8a5a2b"],
      ["M190 170 L194 170 L178 208 L174 208Z", "#8a5a2b"],
      dot(160, 212, "#8a5a2b"),
      [
        "M160 8 C212 8 246 44 246 90 C246 128 214 152 196 178 L124 178 C106 152 74 128 74 90 C74 44 108 8 160 8Z",
        "#f7b733",
      ],
      [
        "M160 8 C212 8 246 44 246 90 C246 128 214 152 196 178 L176 178 C190 150 212 128 212 90 C212 44 190 16 160 8Z",
        "#e2912a",
      ],
      [
        "M160 8 C180 22 190 52 190 90 C190 128 178 152 172 178 L148 178 C142 152 130 128 130 90 C130 52 140 22 160 8Z",
        "#fff1cf",
      ],
      ["M138 206 L182 206 L178 236 L142 236Z", "#a86c35"],
      ["M136 202 L184 202 L184 210 L136 210Z", "#8a5a2b"],
      ["M124 172 L196 172 L190 184 L130 184Z", "#c8741f"],
      dot(160, 90, "#fff1cf"),
    ],
  },
  {
    turn: -4,
    shapes: [
      ["M72 92 L26 40 L62 40 L122 78Z", "#a93421"],
      ["M72 138 L26 190 L62 190 L122 152Z", "#a93421"],
      ["M130 166 L214 166 L202 198 L144 198Z", "#38465c"],
      [
        "M18 115 C52 78 104 56 168 56 C242 56 302 88 302 115 C302 142 242 174 168 174 C104 174 52 152 18 115Z",
        "#ea5a3d",
      ],
      [
        "M18 115 C70 134 116 142 174 142 C234 142 282 132 302 115 C302 142 242 174 168 174 C104 174 52 152 18 115Z",
        "#c94329",
      ],
      [
        "M18 115 C70 102 116 96 174 96 C234 96 282 104 302 115 C282 126 234 132 174 132 C116 132 70 128 18 115Z",
        "#ffd9c4",
      ],
      ["M14 109 L88 109 L96 115 L88 121 L14 121Z", "#8c2918"],
      ["M148 176 L160 176 L160 186 L148 186Z", "#ffe7a8"],
      ["M167 176 L179 176 L179 186 L167 186Z", "#ffe7a8"],
      ["M186 176 L198 176 L198 186 L186 186Z", "#ffe7a8"],
    ],
  },
  {
    turn: -20,
    shapes: [
      ["M152 104 L112 44 L138 44 L212 104Z", "#177d78"],
      ["M44 112 L14 44 L48 44 L104 102Z", "#177d78"],
      ["M34 118 L6 146 L28 146 L84 124Z", "#177d78"],
      [
        "M18 112 C60 98 96 94 134 94 L236 94 C272 94 304 110 310 122 C302 134 270 142 236 142 L128 142 C86 142 48 132 18 112Z",
        "#3dbcae",
      ],
      [
        "M18 112 C60 126 110 128 160 128 L252 128 C278 128 298 126 310 122 C302 134 270 142 236 142 L128 142 C86 142 48 132 18 112Z",
        "#279c92",
      ],
      ["M262 99 C276 103 288 107 296 112 L268 112 C264 109 262 105 262 99Z", "#113f4b"],
      ["M140 130 L76 206 L108 206 L214 130Z", "#bfe5de"],
      [round(150, 111, 5.5), "#e5f7f1"],
      [round(180, 111, 5.5), "#e5f7f1"],
      [round(210, 111, 5.5), "#e5f7f1"],
    ],
  },
  {
    turn: -52,
    shapes: [
      ["M64 98 C34 98 2 108 -28 120 C2 132 34 142 64 142 C70 128 70 112 64 98Z", "#ff9a3d"],
      ["M136 80 C112 44 78 32 34 40 C52 62 58 82 66 106Z", "#5c51b8"],
      ["M136 160 C112 196 78 208 34 200 C52 178 58 158 66 134Z", "#5c51b8"],
      [
        "M58 90 C92 74 132 70 170 70 C232 70 284 98 306 120 C284 142 232 170 170 170 C132 170 92 166 58 150 C66 130 66 110 58 90Z",
        "#a79ff0",
      ],
      [
        "M64 120 C110 126 160 138 220 134 C260 131 290 126 306 120 C284 142 232 170 170 170 C132 170 92 166 58 150 C62 140 64 130 64 120Z",
        "#8a80dd",
      ],
      [
        "M238 84 C268 94 292 106 306 120 C292 134 268 146 238 156 C248 132 248 108 238 84Z",
        "#5c51b8",
      ],
      ["M28 113 L132 113 L142 120 L132 127 L28 127Z", "#463b9c"],
      [round(196, 118, 24), "#f2f0ff"],
      [round(196, 118, 16), "#2b2a63"],
      ["M56 110 C40 111 22 115 8 120 C22 125 40 129 56 130 C60 124 60 116 56 110Z", "#ffe08a"],
    ],
  },
];

const count = 64;
const centre: Point = [160, 120];

/** Splits a path into its segments, each one a short list of points. */
function segments(path: string) {
  const list: Point[][] = [];
  let start: Point = [0, 0];
  let at: Point = [0, 0];
  for (const [, cmd, rest] of path.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    if (cmd === "M") {
      start = at = [n[0], n[1]];
    } else if (cmd === "C") {
      const [a, b, c, d]: Point[] = [at, [n[0], n[1]], [n[2], n[3]], [n[4], n[5]]];
      list.push(
        Array.from({ length: 25 }, (_, i) => {
          const t = i / 24;
          const u = 1 - t;
          const mix = (k: 0 | 1) =>
            u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
          return [mix(0), mix(1)];
        }),
      );
      at = d;
    } else {
      const to: Point = cmd === "L" ? [n[0], n[1]] : start;
      if (to[0] !== at[0] || to[1] !== at[1]) list.push([at, to]);
      at = to;
    }
  }
  return list;
}

const lengthOf = (line: Point[]) =>
  line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);

/** `steps` points spread evenly over a line, from its start up to but not including its end. */
function spread(line: Point[], steps: number): Point[] {
  const total = lengthOf(line);
  const out: Point[] = [];
  let i = 0;
  let done = 0;
  for (let s = 0; s < steps; s++) {
    const goal = (total * s) / steps;
    let leg = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
    while (done + leg < goal && i < line.length - 2) {
      done += leg;
      i++;
      leg = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
    }
    const t = leg ? (goal - done) / leg : 0;
    out.push([
      line[i][0] + (line[i + 1][0] - line[i][0]) * t,
      line[i][1] + (line[i + 1][1] - line[i][1]) * t,
    ]);
  }
  return out;
}

/** The outline as exactly `count` points, every corner kept sharp, always clockwise. */
function outline(path: string, turn: number): Point[] {
  const parts = segments(path);
  const lengths = parts.map(lengthOf);
  const total = lengths.reduce((a, b) => a + b, 0);
  const share = lengths.map((l) => Math.max(1, Math.round((l / total) * count)));
  let left = count - share.reduce((a, b) => a + b, 0);
  while (left !== 0) {
    share[share.indexOf(Math.max(...share))] += Math.sign(left);
    left -= Math.sign(left);
  }
  const points = parts.flatMap((p, i) => spread(p, share[i]));
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % count];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  if (area < 0) points.reverse();
  const cos = Math.cos((turn * Math.PI) / 180);
  const sin = Math.sin((turn * Math.PI) / 180);
  return points.map(([x, y]) => [
    centre[0] + (x - centre[0]) * cos - (y - centre[1]) * sin,
    centre[1] + (x - centre[0]) * sin + (y - centre[1]) * cos,
  ]);
}

/** Starts the outline at the point that makes the trip from the previous machine shortest. */
function align(points: Point[], from: Point[]) {
  let best = 0;
  let least = Number.POSITIVE_INFINITY;
  for (let o = 0; o < count; o++) {
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const p = points[(i + o) % count];
      sum += (p[0] - from[i][0]) ** 2 + (p[1] - from[i][1]) ** 2;
    }
    if (sum < least) {
      least = sum;
      best = o;
    }
  }
  return points.map((_, i) => points[(i + best) % count]);
}

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

export type Machine = { points: Point[]; colour: number[] }[];

export const machines: Machine[] = [];
for (const { turn, shapes } of drawings) {
  const before = machines.at(-1);
  machines.push(
    shapes.map(([path, fill], i) => {
      const points = outline(path, turn);
      return { points: before ? align(points, before[i].points) : points, colour: rgb(fill) };
    }),
  );
}

export const toPath = (points: Point[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;

export const toFill = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(" ")})`;
