import type { CSSProperties } from "react";
import type { Best } from "./game";
import s from "./game-colours.module.css";
import { levels } from "./pigments";

const WIDE = 568;
const shapes = [
  "M6 15C5 8 13 3 20 5s12 4 11 12-7 11-14 10S7 23 6 15Z",
  "M4 18c0-8 8-9 13-12s13 0 15 6-2 14-9 15S4 27 4 18Z",
  "M7 11c4-6 12-7 18-4s8 9 5 15-12 7-18 4S3 17 7 11Z",
];

/** The nine islands on a sea chart. An island keeps the colour you poured on it. */
export function Chart({
  at,
  best,
  total,
  onPick,
}: {
  at: number;
  best: Record<number, Best>;
  total: number;
  onPick: (level: number) => void;
}) {
  const route = levels.reduce((d, { at: [x, y] }, i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = levels[i - 1].at;
    const mid = (px + x) / 2;
    return `${d}C${mid} ${py} ${mid} ${y} ${x} ${y}`;
  }, "");
  return (
    <nav className={s.chart} aria-label="Islands">
      <ol>
        <svg viewBox={`0 0 ${WIDE} 96`} preserveAspectRatio="none" aria-hidden="true">
          <path d={route} vectorEffect="non-scaling-stroke" />
        </svg>
        {levels.map((l, i) => (
          <li
            key={l.name}
            style={
              {
                "--x": `${(l.at[0] / WIDE) * 100}%`,
                "--y": `${(l.at[1] / 96) * 100}%`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              aria-current={i === at ? "step" : undefined}
              aria-label={`Island ${i + 1}, ${l.name}${best[i] ? `, ${best[i].points} of 100` : ""}`}
              onClick={() => onPick(i)}
            >
              <svg viewBox="0 0 36 32" aria-hidden="true">
                <path d={shapes[i % 3]} style={{ fill: best[i]?.paint }} />
              </svg>
            </button>
          </li>
        ))}
      </ol>
      <p>
        <b>{total}</b> of 900
      </p>
    </nav>
  );
}
