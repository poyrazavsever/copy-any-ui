import type { Ref } from "react";
import s from "./game-skittles.module.css";
import { ballShape, HOME, hall, opening, pinShape } from "./view";

/** The hall as a drawing. It is there before the script is, and plays along without WebGL. */
export function Still({ ref }: { ref: Ref<SVGSVGElement> }) {
  const h = hall(HOME);
  const ball = ballShape(HOME, opening.ball);
  const pins = opening.pins
    .map((b, i) => ({ id: `pin-${i}`, i, z: b.p[2], ...pinShape(HOME, b) }))
    .sort((a, b) => a.z - b.z);
  return (
    <svg
      ref={ref}
      className={s.still}
      viewBox="-700 0 1400 560"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="skittles-pin">
          <stop offset="0" stopColor="#dcebea" />
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="0.62" stopColor="#f3f6f3" />
          <stop offset="1" stopColor="#a9c0c0" />
        </linearGradient>
        <linearGradient id="skittles-lane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eed3a6" />
          <stop offset="1" stopColor="#e2ba80" />
        </linearGradient>
        <radialGradient id="skittles-ball" cx="0.34" cy="0.26" r="0.85">
          <stop offset="0" stopColor="#6f8be0" />
          <stop offset="0.25" stopColor="#2c479f" />
          <stop offset="0.7" stopColor="#172a6b" />
          <stop offset="1" stopColor="#0c1740" />
        </radialGradient>
      </defs>
      <path d={h.floor} className={s.floor} />
      <path d={h.pit} className={s.pit} />
      <path d={h.lane} fill="url(#skittles-lane)" />
      <path d={h.boards} className={s.boards} />
      <path d={h.foul} className={s.foul} />
      <g>
        {pins.map((p) => (
          <g key={p.id} data-pin={p.i}>
            <ellipse
              cx={p.shade.x}
              cy={p.shade.y}
              rx={p.shade.rx}
              ry={p.shade.ry}
              className={s.shade}
            />
            <path d={p.body} fill="url(#skittles-pin)" />
            <path d={p.band} className={s.band} />
          </g>
        ))}
        <g data-ball="" transform={`translate(${ball.x} ${ball.y}) scale(${ball.r / 100})`}>
          <ellipse cx="26" cy="92" rx="100" ry="24" className={s.shade} />
          <circle r="100" fill="url(#skittles-ball)" />
          <path d="M-94 -34Q0 -8 94 -34" className={s.ring} />
          <path d="M-94 34Q0 60 94 34" className={s.ring} />
        </g>
      </g>
    </svg>
  );
}
