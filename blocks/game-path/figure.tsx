import s from "./game-path.module.css";
import { FIGURES, type FigureId, figure } from "./stars";

/** A whole constellation in currentColor, sized by CSS. */
export function Figure({
  id,
  w = 100,
  h = 76,
  pad = 9,
  line = 2,
  dot = 1.25,
  className,
}: {
  id: FigureId;
  w?: number;
  h?: number;
  pad?: number;
  line?: number;
  dot?: number;
  className?: string;
}) {
  const stars = figure(id, w, h, pad);
  const at = Object.fromEntries(stars.map((p) => [p.id, p]));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`${s.figure} ${className ?? ""}`} aria-hidden="true">
      <g stroke="currentColor" strokeWidth={line} strokeLinecap="round" opacity="0.5">
        {FIGURES[id].map(([a, b]) => (
          <line key={a + b} x1={at[a]?.x} y1={at[a]?.y} x2={at[b]?.x} y2={at[b]?.y} />
        ))}
      </g>
      {stars.map((p) => (
        <circle key={p.id} cx={p.x} cy={p.y} r={p.r * dot} fill="currentColor" />
      ))}
    </svg>
  );
}
