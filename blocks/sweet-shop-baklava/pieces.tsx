import type { KindId } from "./data";

/**
 * The six cuts, seen from above, light from the upper left. Each one is drawn once around 0,0 in a
 * place of 100 by 112 and reused: "bk-square" is the top, "bk-square-s" its outline for the baked
 * edge, the shadow and the glint.
 */

const f = (n: number) => +n.toFixed(1);
const at = (r: number, a: number) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;

/** Shredded pastry wound into a ring. */
const STRANDS = Array.from({ length: 40 }, (_, i) => {
  const a = (i / 40) * Math.PI * 2;
  const inner = 23 + (i % 3) * 1.5;
  const outer = 39 + (i % 4);
  return `M${at(inner, a)}Q${at((inner + outer) / 2 + 2, a + 0.16)} ${at(outer, a + 0.52)}`;
}).join("");

const GREENS = ["#6f8f22", "#a5bf3f", "#86a52c"];

const CRUMBS: [number, number, number][] = [
  [-13, -9, 0],
  [-3, -14, 40],
  [8, -11, 95],
  [15, -3, 20],
  [-17, 1, 70],
  [-7, -2, 130],
  [4, -3, 10],
  [12, 7, 60],
  [-12, 10, 110],
  [-1, 8, 30],
  [6, 15, 80],
  [-6, 17, 0],
  [18, 12, 140],
  [-20, -13, 50],
];

const SEEDS: [number, number, number][] = [
  [-9, -9, -30],
  [7, -11, 35],
  [13, 3, 85],
  [3, 13, 10],
  [-11, 6, 60],
  [0, 0, -15],
];

const DIAMOND = "M0-52Q3-52 5-48L42-4Q44 0 42 4L5 48Q0 54-5 48L-42 4Q-44 0-42-4L-5-48Q-3-52 0-52Z";
const CARROT = "M-3-49Q0-52 3-49L40 38Q41 43 36 44Q0 51-36 44Q-41 43-40 38Z";
const ALMOND = "M0-19C9-10 12 0 10 8Q7 17 0 17T-10 8C-12 0-9-10 0-19Z";

export function PieceDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="bk-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd169" />
          <stop offset="0.5" stopColor="#f0a52e" />
          <stop offset="1" stopColor="#d9831d" />
        </linearGradient>
        <linearGradient id="bk-toast" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3b04a" />
          <stop offset="1" stopColor="#bf6718" />
        </linearGradient>
        <linearGradient id="bk-roll" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6b548" />
          <stop offset="0.3" stopColor="#ffd77a" />
          <stop offset="1" stopColor="#cf7a1c" />
        </linearGradient>

        <rect id="bk-square-s" x="-41" y="-41" width="82" height="82" rx="4" />
        <path id="bk-diamond-s" d={DIAMOND} />
        <g id="bk-fingers-s">
          <rect x="-42" y="-49" width="39" height="96" rx="9" />
          <rect x="3" y="-49" width="39" height="96" rx="9" />
        </g>
        <circle id="bk-nest-s" r="44" />
        <path id="bk-carrot-s" d={CARROT} />
        <rect id="bk-walnut-s" x="-32" y="-49" width="64" height="96" rx="4" />

        <g id="bk-square">
          <use href="#bk-square-s" fill="url(#bk-gold)" />
          <path
            d="M-41 22Q-20 14-6 28T22 41M41-20Q24-16 14-28T-14-41"
            fill="none"
            stroke="#c97a1e"
            strokeWidth="2"
          />
          {CRUMBS.map(([x, y, r], i) => (
            <path
              key={`${x} ${y}`}
              d="M-5-2L0-5L5-1L3 4L-4 4Z"
              fill={GREENS[i % 3]}
              transform={`translate(${x} ${y}) rotate(${r})`}
            />
          ))}
        </g>

        <g id="bk-diamond">
          <use href="#bk-diamond-s" fill="url(#bk-gold)" />
          <path
            d="M-31-10Q-14-2-10 14T2 45M31 10Q16 2 11-14T-2-44"
            fill="none"
            stroke="#c97a1e"
            strokeWidth="2"
          />
          <path d={ALMOND} fill="#c97a1e" transform="translate(2 4)" />
          <path d={ALMOND} fill="#fff0d2" />
          <path d="M0-12Q-2 0 0 12" fill="none" stroke="#dcb884" strokeWidth="2" />
        </g>

        <g id="bk-fingers">
          {[-22.5, 22.5].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <rect x="-19.5" y="-49" width="39" height="96" rx="9" fill="url(#bk-roll)" />
              <path
                d="M-19-22Q0-12 19-30M-19 4Q0 14 19-4M-19 30Q0 40 19 22"
                fill="none"
                stroke="#c0701b"
                strokeWidth="2.5"
              />
              <path d="M-10-49Q0-38 10-49ZM-10 47Q0 36 10 47Z" fill="#fff0d2" />
            </g>
          ))}
        </g>

        <g id="bk-nest">
          <use href="#bk-nest-s" fill="url(#bk-toast)" />
          <path d={STRANDS} fill="none" stroke="#ffd57c" strokeWidth="3" strokeLinecap="round" />
          <circle r="24" fill="#8a4a12" />
          {SEEDS.map(([x, y, r]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
              <ellipse rx="9.5" ry="6.5" fill="#a8c23f" />
              <path d="M-8-2Q0-9 8-2Q0-4-8-2Z" fill="#8c3557" />
              <path d="M-7 3Q0 6 7 3" fill="none" stroke="#6f8f22" strokeWidth="1.5" />
            </g>
          ))}
        </g>

        <g id="bk-carrot">
          <use href="#bk-carrot-s" fill="url(#bk-gold)" />
          <path d="M0-44L8 46Q0 48-8 46Z" fill="#6f8f22" />
          <path d="M0-28L4 46Q0 47-4 46Z" fill="#a5bf3f" />
          <path
            d="M-10-23L-28 41M-6-8L-18 44M10-23L28 41M6-8L18 44"
            fill="none"
            stroke="#c97a1e"
            strokeWidth="2"
          />
        </g>

        <g id="bk-walnut">
          <use href="#bk-walnut-s" fill="url(#bk-toast)" />
          <path
            d="M-32-28Q-14-34 0-28T32-30M-32 30Q-12 24 4 31T32 27"
            fill="none"
            stroke="#a85a14"
            strokeWidth="2"
          />
          <path
            d="M0-20Q7-25 13-19Q21-17 19-8Q24 0 18 7Q18 17 9 17Q4 22 0 17Q-4 22-9 17Q-18 17-18 7Q-24 0-19-8Q-21-17-13-19Q-7-25 0-20Z"
            fill="#7a3f14"
          />
          <path
            d="M0-17V15M-5-13Q-13-13-11-5Q-17 0-10 4Q-12 11-5 11M5-13Q13-13 11-5Q17 0 10 4Q12 11 5 11"
            fill="none"
            stroke="#d29a5c"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </defs>
    </svg>
  );
}

/** One piece with its baked edge and shadow. Carrot slices lie head to tail, like in the tray. */
export function Piece({ kind, turned, shine }: { kind: KindId; turned?: boolean; shine?: string }) {
  const turn = turned && kind === "carrot" ? " rotate(180)" : "";
  const edge = `#bk-${kind}-s`;
  return (
    <>
      <use href={edge} fill="#5b1d10" opacity="0.2" transform={`translate(6 12)${turn}`} />
      <use href={edge} fill="#8f4510" transform={`translate(0 7)${turn}`} />
      <use href={edge} fill="#d08a34" transform={`translate(0 3.5)${turn}`} />
      <use href={`#bk-${kind}`} transform={turn || undefined} />
      {shine ? (
        <use
          href={edge}
          className={shine}
          fill="#fffbe6"
          transform={turn || undefined}
          data-shine=""
        />
      ) : null}
    </>
  );
}
