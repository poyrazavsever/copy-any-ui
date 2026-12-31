import { useId } from "react";
import { DEPTH, layout, type Roof, sunAt, sunVector, type Vec } from "./model";
import s from "./solar-home.module.css";

/* An isometric model in metres: x to the lower right, y to the lower left, z up. */
const C = Math.cos(Math.PI / 6);
const fix = (n: number) => Math.round(n * 100) / 100;
const put = ([x, y, z]: Vec) => `${fix((x - y) * C)},${fix((x + y) / 2 - z)}`;
const shape = (points: Vec[]) => points.map(put).join(" ");
const DISC = 10.4;
/** The sun path is drawn steeper than it is, so that it stays clear of the roof. */
const high = ([x, y, z]: Vec): Vec => [x * 10.5, y * 10.5, z * 16.5];
const rad = Math.PI / 180;

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t)))).join(",")})`;
const WALL = [
  [146, 172, 177],
  [255, 255, 255],
];
const TILE = [
  [38, 78, 88],
  [92, 137, 146],
];
const PANEL = [
  [7, 38, 49],
  [22, 82, 104],
];

/** The outline around a set of flat points. */
const hull = (points: number[][]) => {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: number[][]) => {
    const out: number[][] = [];
    for (const q of list) {
      while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
};

const face = (x0: number, x1: number, y: number, z0: number, z1: number): Vec[] => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];
const side = (x: number, y0: number, y1: number, z0: number, z1: number): Vec[] => [
  [x, y0, z0],
  [x, y1, z0],
  [x, y1, z1],
  [x, y0, z1],
];

export function House({
  roof,
  hour,
  declination,
  className,
}: {
  roof: Roof;
  hour: number;
  declination: number;
  className?: string;
}) {
  const id = useId();
  const { alt, az } = sunAt(hour, declination);
  const sun = sunVector(alt, az, roof.facing);
  const up = alt > 0;
  const strong = Math.max(0, Math.min(1, alt / 14));
  const { length, rows, cols, slope } = layout(roof.area, roof.tilt);
  const t = Math.tan(roof.tilt * rad);
  const L = length / 2;
  const D = DEPTH / 2;
  const eave = 3.3;
  const top = eave + D * t;
  const lit = (n: Vec, pair: number[][], base = 0.3) =>
    mix(
      pair[0],
      pair[1],
      base +
        (1 - base) * strong * Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) * 1.25,
    );
  const sin = Math.sin(roof.tilt * rad);
  const cos = Math.cos(roof.tilt * rad);
  const front = lit([0, sin, cos], TILE);
  const wallY = lit([0, 1, 0], WALL);
  const wallX = lit([1, 0, 0], WALL, 0.12);
  const glass = alt < 7 ? "#ffd23f" : "#1b5a68";

  const over = 0.45;
  /** A point on the front slope: along the house, and metres down from the ridge. */
  const on = (x: number, down: number, lift = 0): Vec => [
    x,
    down * cos + lift * sin,
    top - down * sin + lift * cos,
  ];
  const whole = slope + over;

  /* The low wing on the far side. */
  const wing = { x0: -L - 3.4, x1: -L, y0: -2.4, y1: 2.6, h: 2.7 };

  const cast = (points: Vec[]) =>
    hull(
      points.flatMap(([x, y, z]) => {
        const far = Math.min(z / Math.max(0.02, sun[2]), 60);
        return [
          [x, y],
          [x - sun[0] * far, y - sun[1] * far],
        ];
      }),
    ).map(([x, y]): Vec => [x, y, 0]);
  const body: Vec[] = [
    [-L, -D, eave],
    [-L, D, eave],
    [L, -D, eave],
    [L, D, eave],
    [-L, 0, top],
    [L, 0, top],
  ];
  const low: Vec[] = [
    [wing.x0, wing.y0, wing.h],
    [wing.x0, wing.y1, wing.h],
    [wing.x1, wing.y0, wing.h],
    [wing.x1, wing.y1, wing.h],
  ];

  const path: string[] = [];
  for (let h = 4; h <= 22.5; h += 0.25) {
    const at = sunAt(h, declination);
    if (at.alt < 0) continue;
    const v = sunVector(at.alt, at.az, roof.facing);
    path.push(put(high(v)));
  }
  const place = put(high(sun)).split(",");

  const across = cols * 1.13 - 0.05;
  const down = rows * 1.75 - 0.05;
  const x0 = -across / 2;
  const d0 = (slope - down) / 2;

  return (
    <svg
      viewBox="-13.5 -14.8 27 22.8"
      className={`${s.house} ${className ?? ""}`}
      role="img"
      aria-label={`A white house with ${rows * cols} solar panels on the roof, ${up ? "in sunlight" : "after sunset"}`}
    >
      <defs>
        <clipPath id={`${id}ground`}>
          <ellipse rx={DISC * C * Math.SQRT2} ry={(DISC / 2) * Math.SQRT2} />
        </clipPath>
      </defs>
      <ellipse rx={DISC * C * Math.SQRT2} ry={(DISC / 2) * Math.SQRT2} className={s.ground} />
      {["N", "E", "S", "W"].map((name, i) => {
        const v = sunVector(0, i * 90, roof.facing);
        const [x, y] = put([v[0] * 12.2, v[1] * 12.2, 0]).split(",");
        return (
          <text key={name} x={x} y={Number(y) + 0.3} className={s.pole}>
            {name}
          </text>
        );
      })}
      {up && (
        <g className={s.shadow} opacity={0.25 + 0.75 * strong} clipPath={`url(#${id}ground)`}>
          <polygon points={shape(cast(body))} />
          <polygon points={shape(cast(low))} />
        </g>
      )}
      <polyline points={path.join(" ")} className={s.path} />

      <polygon points={shape(face(wing.x0, wing.x1, wing.y1, 0, wing.h))} fill={wallY} />
      <polygon
        points={shape(face(wing.x0 + 0.45, wing.x1 - 0.5, wing.y1, 0, 2.15))}
        fill={mix(TILE[0], TILE[1], 0.75)}
      />
      <polygon
        points={shape([
          [wing.x0 - 0.2, wing.y0 - 0.2, wing.h + 0.2],
          [wing.x1, wing.y0 - 0.2, wing.h + 0.2],
          [wing.x1, wing.y1 + 0.3, wing.h + 0.2],
          [wing.x0 - 0.2, wing.y1 + 0.3, wing.h + 0.2],
        ])}
        fill={lit([0, 0, 1], TILE)}
      />
      <polygon
        points={shape(face(wing.x0 - 0.2, wing.x1, wing.y1 + 0.3, wing.h, wing.h + 0.2))}
        fill={mix(TILE[0], TILE[1], 0.2)}
      />

      <polygon
        points={shape([
          [-L - over, 0, top],
          [L + over, 0, top],
          [L + over, -D - over, top - (D + over) * t],
          [-L - over, -D - over, top - (D + over) * t],
        ])}
        fill={lit([0, -sin, cos], TILE)}
      />
      <polygon points={shape(face(-L, L, D, 0, eave))} fill={wallY} />
      <polygon
        points={shape([
          [L, D, 0],
          [L, -D, 0],
          [L, -D, eave],
          [L, 0, top],
          [L, D, eave],
        ])}
        fill={wallX}
      />
      <polygon points={shape(face(-L + 0.6, -L + 1.65, D, 0, 2.3))} fill="#ff8a2b" />
      <polygon
        points={shape(face(-L + 2.1, Math.max(-L + 2.5, L - 0.6), D, 0.05, 2.3))}
        fill={glass}
      />
      <polygon points={shape(side(L, -0.2, 2.8, 0.05, 2.3))} fill={glass} />
      <polygon points={shape(side(L, -2.7, -1.5, 0.95, 2.3))} fill={glass} />
      {top > 5.4 && <polygon points={shape(side(L, -0.75, 0.75, 3.35, 4.5))} fill={glass} />}
      <g stroke="#fff" strokeWidth="0.09" opacity="0.9">
        {length > 5.6 && (
          <polyline
            points={shape([
              [(L + -L + 1.5) / 2, D, 0.05],
              [(L + -L + 1.5) / 2, D, 2.3],
            ])}
          />
        )}
        <polyline
          points={shape([
            [L, 1.3, 0.05],
            [L, 1.3, 2.3],
          ])}
        />
      </g>

      {/* Roof edge, front slope, panels. */}
      <polygon
        points={shape([
          [L + over, 0, top + 0.02],
          [L + over, -D - over, top - (D + over) * t],
          [L + over, -D - over, top - (D + over) * t - 0.24],
          [L + over, 0, top - 0.26],
          [L + over, whole * cos, top - whole * sin - 0.24],
          [L + over, whole * cos, top - whole * sin],
        ])}
        fill={mix(TILE[0], TILE[1], 0.12)}
      />
      <polygon
        points={shape([
          on(-L - over, 0),
          on(L + over, 0),
          on(L + over, whole),
          on(-L - over, whole),
        ])}
        fill={front}
      />
      <polygon
        points={shape([
          on(-L - over, whole),
          on(L + over, whole),
          [L + over, whole * cos, top - whole * sin - 0.24],
          [-L - over, whole * cos, top - whole * sin - 0.24],
        ])}
        fill={mix(TILE[0], TILE[1], 0.12)}
      />
      {Array.from({ length: rows * cols }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const a = x0 + c * 1.13;
        const b = d0 + r * 1.75;
        return (
          <g key={`${r}-${c}`} className={s.panel}>
            <polygon
              points={shape([
                on(a, b, 0.1),
                on(a + 1.08, b, 0.1),
                on(a + 1.08, b + 1.7, 0.1),
                on(a, b + 1.7, 0.1),
              ])}
              fill={lit([0, sin, cos], PANEL, 0.1)}
            />
            <polyline points={shape([on(a, b + 0.85, 0.1), on(a + 1.08, b + 0.85, 0.1)])} />
          </g>
        );
      })}
      {up && <circle cx={place[0]} cy={place[1]} r="1.05" className={s.sun} />}
    </svg>
  );
}
