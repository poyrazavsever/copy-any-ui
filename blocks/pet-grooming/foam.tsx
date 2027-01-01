import type { CSSProperties } from "react";
import s from "./pet-grooming.module.css";

const WIDE = 2640;
const wave = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/* Three rows of suds, the back one smaller, higher and a little bluer. */
const SUDS = [0, 1, 2].flatMap((row) => {
  const step = [50, 58, 72][row];
  return Array.from({ length: Math.ceil(WIDE / step) + 1 }, (_, i) => {
    const n = row * 100 + i;
    const hill = Math.sin(i * 0.62 + row) * 16 + Math.sin(i * 0.23) * 14;
    return {
      key: `${row}-${i}`,
      row,
      x: Math.round(i * step + (wave(n) - 0.5) * 26),
      y: Math.round([98, 132, 176][row] + hill + (wave(n + 7) - 0.5) * 18),
      r: Math.round([30, 38, 52][row] + wave(n + 3) * 18),
    };
  });
});

const BUBBLES = [
  [1010, 46, 11],
  [1042, 24, 6],
  [1268, 34, 9],
  [1490, 40, 13],
  [1526, 14, 7],
  [1790, 30, 10],
  [620, 36, 10],
  [330, 28, 8],
  [2160, 34, 12],
] as const;

export function Foam({ id, state }: { id: string; state: "on" | "off" | "rinsed" }) {
  return (
    <div className={s.foam} data-state={state} aria-hidden="true">
      <svg viewBox={`0 0 ${WIDE} 200`} width={WIDE} height={200} focusable="false">
        <title>Foam</title>
        <defs>
          <radialGradient id={`${id}-suds`} cx="0.4" cy="0.3" r="0.75">
            <stop offset="0.35" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dcebf7" />
          </radialGradient>
          <radialGradient id={`${id}-back`} cx="0.4" cy="0.3" r="0.75">
            <stop offset="0.1" stopColor="#f4faff" />
            <stop offset="1" stopColor="#bcd9ee" />
          </radialGradient>
          <radialGradient id={`${id}-front`} cx="0.45" cy="0.25" r="0.8">
            <stop offset="0.6" stopColor="#ffffff" />
            <stop offset="1" stopColor="#edf5fb" />
          </radialGradient>
        </defs>
        {SUDS.map((c) => (
          <circle
            key={c.key}
            cx={c.x}
            cy={c.y}
            r={c.r}
            fill={`url(#${id}-${["back", "suds", "front"][c.row]})`}
            style={{ "--at": `${Math.round((c.x / WIDE) * 520 + c.row * 90)}ms` } as CSSProperties}
          />
        ))}
        <rect className={s.foamFloor} x="0" y="168" width={WIDE} height="40" fill="#ffffff" />
        {BUBBLES.map(([x, y, r]) => (
          <g key={x} style={{ "--at": `${Math.round((x / WIDE) * 520 + 420)}ms` } as CSSProperties}>
            <circle
              cx={x}
              cy={y}
              r={r}
              fill="#ffffff"
              fillOpacity="0.35"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.2} fill="#ffffff" />
          </g>
        ))}
      </svg>
    </div>
  );
}
