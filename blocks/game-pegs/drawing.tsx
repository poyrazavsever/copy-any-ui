import { memo } from "react";
import s from "./game-pegs.module.css";
import { holes } from "./rules";
import { GROOVE, spot } from "./stage";

/** The lacquered board: rim, groove, the raised middle and its 33 hollows. */
export const BoardDrawing = memo(function BoardDrawing() {
  return (
    <svg className={s.board} viewBox="0 0 1000 1000" aria-hidden="true">
      <defs>
        <linearGradient id="pegs-rim" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="var(--sec-lacquer-light)" />
          <stop offset="0.45" stopColor="var(--sec-lacquer)" />
          <stop offset="1" stopColor="var(--sec-lacquer-deep)" />
        </linearGradient>
        <linearGradient id="pegs-groove" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="var(--sec-lacquer-deep)" />
          <stop offset="0.6" stopColor="#3a0739" />
          <stop offset="1" stopColor="#6d1c66" />
        </linearGradient>
        <radialGradient id="pegs-top" cx="0.36" cy="0.26" r="0.85">
          <stop offset="0" stopColor="#7a2272" />
          <stop offset="0.5" stopColor="var(--sec-lacquer)" />
          <stop offset="1" stopColor="#36073a" />
        </radialGradient>
        <radialGradient id="pegs-hole" cx="0.5" cy="0.62" r="0.62">
          <stop offset="0" stopColor="#4a0e49" />
          <stop offset="0.55" stopColor="#2a042d" />
          <stop offset="1" stopColor="#16001a" />
        </radialGradient>
        <linearGradient id="pegs-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9f3" stopOpacity="0.34" />
          <stop offset="1" stopColor="#ffd9f3" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pegs-edge" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#ffc4ec" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ffc4ec" stopOpacity="0.1" />
          <stop offset="0.75" stopColor="#ff7cc8" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ff7cc8" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <circle cx="500" cy="500" r="500" fill="url(#pegs-rim)" />
      <circle cx="500" cy="500" r="498" fill="none" stroke="url(#pegs-edge)" strokeWidth="3" />
      <circle cx="500" cy="500" r={GROOVE + 46} fill="url(#pegs-groove)" />
      <circle
        cx="500"
        cy="500"
        r={GROOVE + 47}
        fill="none"
        stroke="#ff9bdb"
        strokeOpacity="0.28"
        strokeWidth="2"
      />
      <circle cx="500" cy="500" r={GROOVE - 45} fill="url(#pegs-top)" />
      <circle
        cx="500"
        cy="500"
        r={GROOVE - 46}
        fill="none"
        stroke="url(#pegs-edge)"
        strokeWidth="2.5"
      />
      <path
        d="M140 412C166 232 318 118 500 118C640 118 758 184 824 292C700 236 560 262 440 318C330 370 214 416 140 412Z"
        fill="url(#pegs-gloss)"
      />
      {holes.map((h, i) => {
        const p = spot(i);
        return (
          <g key={`${h.r}${h.c}`} transform={`translate(${p.x} ${p.y})`}>
            <circle r="33" fill="url(#pegs-hole)" />
            <path
              d="M-31 11A33 33 0 0 0 31 11"
              fill="none"
              stroke="#ff9bdb"
              strokeOpacity="0.45"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </svg>
  );
});

const candy = [
  { name: "lemon", light: "#fff6a8", main: "#ffd21f", deep: "#e88a00", glow: "#fffbd0" },
  { name: "mint", light: "#c9ffe6", main: "#2fe0a0", deep: "#00936f", glow: "#e2fff2" },
  { name: "sky", light: "#cdf0ff", main: "#3fb2ff", deep: "#1160d8", glow: "#e4f7ff" },
];

/** Shared paints and shapes of the three drops; every peg only points at them. */
export const Candy = memo(function Candy() {
  return (
    <svg className={s.defs} aria-hidden="true">
      <defs>
        <radialGradient id="pegs-shine" cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.98" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.78" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        {candy.map((c, i) => (
          <g key={c.name}>
            <radialGradient id={`pegs-body-${i}`} cx="0.42" cy="0.36" r="0.64">
              <stop offset="0" stopColor={c.light} />
              <stop offset="0.4" stopColor={c.main} />
              <stop offset="0.82" stopColor={c.deep} />
              <stop offset="1" stopColor={c.main} />
            </radialGradient>
            <radialGradient id={`pegs-glow-${i}`}>
              <stop offset="0" stopColor={c.glow} stopOpacity="0.95" />
              <stop offset="1" stopColor={c.main} stopOpacity="0" />
            </radialGradient>
            <symbol id={`pegs-drop-${i}`} viewBox="-44 -44 88 88">
              <circle r="42" fill={`url(#pegs-body-${i})`} />
              <ellipse
                cx="13"
                cy="19"
                rx="25"
                ry="19"
                transform="rotate(-34 13 19)"
                fill={`url(#pegs-glow-${i})`}
              />
            </symbol>
            <symbol id={`pegs-twist-${i}`} viewBox="-44 -44 88 88">
              <path
                d="M-30 -14C-14 -30 4 -14 2 0C0 14 18 30 32 12C22 34 -8 32 -10 6C-11 -8 -20 -14 -30 -14Z"
                fill={c.glow}
                fillOpacity="0.62"
              />
            </symbol>
          </g>
        ))}
        <symbol id="pegs-light" viewBox="-44 -44 88 88">
          <ellipse
            cx="-14"
            cy="-19"
            rx="18"
            ry="11"
            transform="rotate(-38 -14 -19)"
            fill="url(#pegs-shine)"
          />
          <path
            d="M-22 31A38 38 0 0 0 31 22"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </symbol>
      </defs>
    </svg>
  );
});

/** Colour follows the slanted thirds of the board, the same three the solver counts with. */
const tint = (hole: number) => (holes[hole].r + holes[hole].c) % 3;

export const Drop = memo(function Drop({ id }: { id: number }) {
  const p = spot(id);
  const c = tint(id);
  return (
    <span
      data-peg={id}
      className={s.peg}
      style={{ transform: `translate(${p.x / 10}cqw, ${p.y / 10}cqw)` }}
    >
      <i className={s.shade} data-tint={c} />
      <span className={s.ball}>
        <svg aria-hidden="true" viewBox="-44 -44 88 88">
          <use href={`#pegs-drop-${c}`} x="-44" y="-44" width="88" height="88" />
        </svg>
        <svg
          data-twist
          aria-hidden="true"
          viewBox="-44 -44 88 88"
          style={{ transform: `rotate(${(id * 1.3).toFixed(3)}rad)` }}
        >
          <use href={`#pegs-twist-${c}`} x="-44" y="-44" width="88" height="88" />
        </svg>
        <svg aria-hidden="true" viewBox="-44 -44 88 88">
          <use href="#pegs-light" x="-44" y="-44" width="88" height="88" />
        </svg>
      </span>
    </span>
  );
});
