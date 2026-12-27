import { memo } from "react";
import s from "./game-morris.module.css";
import { lines, points } from "./rules";

const at = (p: number) => `${8 + points[p].col * 14} ${8 + points[p].row * 14}`;
const all = lines.map(([a, , c]) => `M${at(a)}L${at(c)}`);

/** The board is nothing but thin pale lines let into the cloth. `hot` are lines of three. */
export const Lines = memo(function Lines({ hot, held }: { hot: string; held: string }) {
  const fresh = hot.split(",");
  const kept = held.split(",");
  return (
    <svg className={s.lines} viewBox="0 0 100 100" aria-hidden="true">
      <path d={all.join("")} className={s.groove} />
      <path d={all.join("")} className={s.inlay} />
      {all.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          className={s.three}
          data-kept={kept.includes(String(i))}
          data-hot={fresh.includes(String(i))}
        />
      ))}
      {points.map((_, p) => (
        <circle
          key={at(p)}
          cx={at(p).split(" ")[0]}
          cy={at(p).split(" ")[1]}
          r="1"
          className={s.dot}
        />
      ))}
    </svg>
  );
});

const n = (v: number) => Math.round(v * 100) / 100;

/** The outline of one pebble: a circle pushed out of shape a little, never twice the same. */
function outline(seed: number) {
  const a = 0.05 + ((seed * 7) % 5) * 0.012;
  const b = 0.018 + ((seed * 3) % 4) * 0.009;
  const count = 12;
  const p = Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2;
    const r = 45 * (0.94 + a * Math.cos(2 * t + seed * 1.7) + b * Math.cos(3 * t + seed * 2.9));
    return [r * Math.cos(t), r * Math.sin(t)];
  });
  const q = (i: number) => p[(i + count) % count];
  return `M${n(p[0][0])} ${n(p[0][1])}${p
    .map((_, i) => {
      const [a0, a1, a2, a3] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      const c = [0, 1].map((k) => [a1[k] + (a2[k] - a0[k]) / 6, a2[k] - (a3[k] - a1[k]) / 6]);
      return `C${n(c[0][0])} ${n(c[1][0])} ${n(c[0][1])} ${n(c[1][1])} ${n(a2[0])} ${n(a2[1])}`;
    })
    .join("")}Z`;
}

const colours = [
  { light: "#ffd3c4", main: "#ff9680", deep: "#d5543f", edge: "#b13c2c", fleck: "#b8402f" },
  { light: "#7f95dd", main: "#33478f", deep: "#18265f", edge: "#0f1a47", fleck: "#c3cef5" },
];

/** Paints shared by all pebbles. */
export const Paints = memo(function Paints() {
  return (
    <svg className={s.defs} aria-hidden="true">
      <defs>
        {colours.map((c, i) => (
          <radialGradient key={c.main} id={`morris-body-${i}`} cx="0.36" cy="0.28" r="0.82">
            <stop offset="0" stopColor={c.light} />
            <stop offset="0.38" stopColor={c.main} />
            <stop offset="0.82" stopColor={c.deep} />
            <stop offset="1" stopColor={c.edge} />
          </radialGradient>
        ))}
        <radialGradient id="morris-sheen">
          <stop offset="0" stopColor="#fff" stopOpacity="0.62" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
});

export const Pebble = memo(function Pebble({ id }: { id: number }) {
  const side = id < 9 ? 0 : 1;
  const c = colours[side];
  const seed = id * 1.37 + 1;
  const spin = (id * 67) % 360;
  /* Every third stone has a pale vein, the others a few flecks. */
  const vein = id % 3 === 1;
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <path d={outline(seed)} fill={`url(#morris-body-${side})`} />
      <g transform={`rotate(${spin})`} opacity={side ? 0.5 : 0.45}>
        {vein ? (
          <path
            d="M-36 9C-20 2 -8 13 8 6S28 -4 37 -1"
            fill="none"
            stroke={side ? c.fleck : "#fff1ea"}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ) : (
          <g fill={c.fleck}>
            <circle cx="12" cy="-20" r="1.7" />
            <circle cx="-17" cy="15" r="2.2" />
            <circle cx="22" cy="10" r="1.3" />
            <circle cx="-6" cy="28" r="1.5" />
            <circle cx="-26" cy="-8" r="1.2" />
          </g>
        )}
      </g>
      <ellipse
        cx="-13"
        cy="-18"
        rx="22"
        ry="14"
        transform="rotate(-32 -13 -18)"
        fill="url(#morris-sheen)"
      />
    </svg>
  );
});
