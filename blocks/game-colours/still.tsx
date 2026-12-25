import { type CSSProperties, memo, useMemo } from "react";
import s from "./game-colours.module.css";
import { FOOT, pines, relief } from "./land";
import { blend, css, type Level } from "./pigments";

/*
 * The island as a drawing: the same relief, seen by the same camera, cut into small faces. It is on
 * the page from the first byte and stays until the graphics card has really drawn its picture, or
 * for good without one. Paint runs down over it from ring to ring.
 */

const SECTORS = 48;
/** How far down the slope each ring lies, 0 at the top, 1 at the edge of the beach. */
const RINGS = [0, 0.05, 0.11, 0.18, 0.27, 0.38, 0.5, 0.62, 0.74, 0.86, 0.94, 1];
const SUN = [-0.713, 0.644, 0.276];

/** The camera of island-gl.ts. A hundred steps are half the height of the picture. */
const [SIN, COS, FAR] = [Math.sin(0.66), Math.cos(0.66), 7.4];
function see(x: number, y: number, z: number) {
  const k = 500 / (FAR - SIN * y - COS * z);
  return [x * k, (0.16 + SIN * z - COS * y) * k];
}
const run = (points: number[][]) => points.map((p) => p.map((n) => n.toFixed(1)).join(" "));

type Face = { d: string; tone: number; ring: number; near: number };

function draw(level: Level) {
  const shape = relief(level);
  const { at, top } = shape;
  const angles = Array.from({ length: SECTORS }, (_, i) => (i / SECTORS) * Math.PI * 2);
  /** From a point outwards until the coast is `goal` away. */
  const reach = (x: number, z: number, a: number, goal: number) => {
    let [low, high] = [0, 3];
    for (let i = 0; i < 14; i++) {
      const mid = (low + high) / 2;
      if (at(x + Math.cos(a) * mid, z + Math.sin(a) * mid).out < goal) low = mid;
      else high = mid;
    }
    return low;
  };
  const ring = (goal: number) =>
    `M${run(
      Array.from({ length: 96 }, (_, i) => {
        const a = (i / 96) * Math.PI * 2;
        const far = reach(0, 0, a, goal);
        return see(Math.cos(a) * far, goal < 1 ? 0.03 : 0, Math.sin(a) * far);
      }),
    ).join("L")}Z`;

  const net = angles.map((a) => {
    const far = reach(top[0], top[1], a, FOOT);
    return RINGS.map((r) => {
      const x = top[0] + Math.cos(a) * far * r;
      const z = top[1] + Math.sin(a) * far * r;
      return [x, r === 1 ? 0.03 : at(x, z).y, z];
    });
  });
  const faces: Face[] = [];
  for (let i = 0; i < SECTORS; i++)
    for (let r = 0; r < RINGS.length - 1; r++) {
      const next = net[(i + 1) % SECTORS];
      const corners = [net[i][r], net[i][r + 1], next[r + 1], next[r]];
      const [x, , z] = [0, 1, 2].map((k) => corners.reduce((sum, c) => sum + c[k], 0) / 4);
      const y = at(x, z).y;
      const e = 0.03;
      const slope = [at(x - e, z).y - at(x + e, z).y, 2 * e, at(x, z - e).y - at(x, z + e).y];
      const long = Math.hypot(...slope);
      let light = Math.max(0, slope.reduce((sum, v, k) => sum + v * SUN[k], 0) / long);
      // Whatever stands between here and the sun throws a shadow.
      for (let k = 1; k < 9; k++) {
        const far = k * 0.09;
        const over = at(x + SUN[0] * far, z + SUN[2] * far).y - (y + 0.012 + SUN[1] * far);
        if (over > 0) light *= Math.max(0, 1 - over / (0.03 + far * 0.1));
      }
      faces.push({
        d: `M${run(corners.map(([a, b, c]) => see(a, b, c))).join("L")}Z`,
        tone: light,
        ring: r,
        near: z,
      });
    }
  for (const { x, y, z, tall } of pines(level, shape)) {
    const [px, py] = see(x, y, z);
    const [, tip] = see(x, y + tall, z);
    const w = tall * 0.3 * 68;
    const ringAt = Math.min(9, Math.floor(Math.hypot(x - top[0], z - top[1]) * 10) + 1);
    for (const side of [-1, 1])
      faces.push({
        d: `M${run([
          [px, tip],
          [px + side * w, py],
          [px, py + w * 0.36],
        ]).join("L")}Z`,
        tone: side < 0 ? 0.62 : 0.06,
        ring: ringAt,
        near: z + 0.06,
      });
  }
  // From back to front, like a painter.
  faces.sort((a, b) => a.near - b.near);
  const waves = [1.045, 1.13, 1.24, 1.38, 1.54].map(ring);
  return { faces, waves, coast: ring(1), foot: ring(FOOT) };
}

const mixed = (t: number) =>
  css(
    [0.57 + 0.41 * t, 0.54 + 0.42 * t, 0.68 + 0.29 * t].map((v) => Math.min(0.99, v)) as [
      number,
      number,
      number,
    ],
  );

export const Still = memo(function Still({
  level,
  paint,
}: {
  level: Level;
  paint?: [number, number, number];
}) {
  const { faces, waves, coast, foot } = useMemo(() => draw(level), [level]);
  /** The same light as in the shader, with 1 on level ground. */
  const tone = (light: number) => {
    const t = Math.min(1, light / 0.86);
    if (!paint) return mixed(t);
    const fair = 0.78 * ((0.62 + 0.6 * light) / 1.006) + 0.22;
    return css(paint.map((v) => Math.min(1, v * fair)) as [number, number, number]);
  };
  return (
    <div className={s.still} aria-hidden="true">
      <svg viewBox="-100 -100 200 200" key={level.name} aria-hidden="true">
        <path d={waves[2]} fill="#fff" opacity="0.1" />
        <path d={waves[1]} fill="#fff" opacity="0.12" />
        <g fill="none" stroke="#fff" strokeLinejoin="round">
          {waves.map((d, i) => (
            <path
              key={d}
              d={d}
              strokeWidth={[1, 0.6, 0.45, 0.4, 0.36][i]}
              opacity={[0.95, 0.6, 0.42, 0.28, 0.15][i]}
            />
          ))}
        </g>
        <path d={coast} fill={css(blend(level.recipe))} />
        <path
          className={s.face}
          d={foot}
          style={{ "--ring": 10 } as CSSProperties}
          fill={tone(0.644)}
        />
        <g strokeWidth="0.5" strokeLinejoin="round">
          {faces.map((f, i) => {
            const fill = tone(f.tone);
            return (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: the faces of one island never move
                key={i}
                className={s.face}
                data-ring={f.ring}
                d={f.d}
                fill={fill}
                stroke={fill}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
});
