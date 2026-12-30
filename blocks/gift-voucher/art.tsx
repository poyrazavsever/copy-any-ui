import s from "./gift-voucher.module.css";
import type { DesignId } from "./shop";

// Four drawings for the top third of the voucher, 105 by 49.5. Each one runs into the colour below it.
const TILE = "M0 0H26.25A26.25 26.25 0 0 1 0 26.25Z";
const TURNS: [number, number, number, string][] = [
  [0, 0, 0, "a"],
  [1, 0, 180, "b"],
  [2, 0, 270, "a"],
  [3, 0, 90, "b"],
  [0, 1, 270, "b"],
  [1, 1, 90, "a"],
  [2, 1, 0, "b"],
  [3, 1, 180, "a"],
];

export function Art({ design }: { design: DesignId }) {
  return (
    <svg
      className={s.art}
      viewBox="0 0 105 49.5"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {design === "stripes" && (
        <>
          <rect className={s.white} width="105" height="49.5" />
          <path className={s.tomato} d="M-16.5 52 35.5 0H57L5 52Z" />
          <path className={s.pink} d="M26.5 52 78.5 0H100L48 52Z" />
          <path className={s.cobalt} d="M69.5 52 121.5 0V52Z" />
          <path className={s.cobalt} d="M-38 52 14 0H-8L-60 52Z" />
        </>
      )}
      {design === "sun" && (
        <>
          <rect className={s.cobalt} width="105" height="49.5" />
          <circle className={s.pink} cx="52.5" cy="49.5" r="42" />
          <circle className={s.tomato} cx="52.5" cy="49.5" r="28" />
        </>
      )}
      {design === "humps" && (
        <>
          <rect className={s.tomato} width="105" height="49.5" />
          {[17.5, 52.5, 87.5].map((x) => (
            <g key={x}>
              <path
                className={s.pink}
                d={`M${x - 17.5} 49.5V32a17.5 17.5 0 0 1 35 0V52H${x - 17.5}Z`}
              />
              <circle className={x === 52.5 ? s.cobalt : s.white} cx={x} cy="32" r="8" />
            </g>
          ))}
        </>
      )}
      {design === "tiles" && (
        <>
          <rect className={s.white} width="105" height="49.5" />
          <g transform="translate(0 -3)">
            {TURNS.map(([x, y, turn, c]) => (
              <path
                key={`${x}-${y}`}
                className={c === "a" ? s.cobalt : s.tomato}
                d={TILE}
                transform={`translate(${x * 26.25} ${y * 26.25}) rotate(${turn} 13.125 13.125)`}
              />
            ))}
          </g>
        </>
      )}
    </svg>
  );
}
