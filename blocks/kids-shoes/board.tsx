import s from "./kids-shoes.module.css";
import type { Size } from "./sizes";

/* The board is drawn in real millimetres: one unit is one millimetre, the heel stands at zero. */
const WALL = 10;

const INNER_SIDE =
  "M0 0C0 -.1 .05 -.15 .14 -.15C.28 -.15 .36 -.152 .48 -.172C.6 -.195 .66 -.232 .76 -.232C.9 -.232 1 -.17 1 -.05";
const OUTER_SIDE =
  "M0 0C0 .1 .05 .15 .14 .15C.28 .15 .38 .172 .5 .21C.6 .24 .66 .252 .74 .25C.9 .245 1 .11 1 -.05";

/** Stretches a unit path so that the inside of the shoe is exactly `inner` long. */
function stretch(d: string, inner: number) {
  const long = inner + WALL;
  let isX = true;
  return d.replace(/-?\d*\.?\d+/g, (n) => {
    const v = Number(n) * long + (isX ? -WALL / 2 : 0);
    isX = !isX;
    return v.toFixed(2);
  });
}

const TICKS = Array.from({ length: 49 }, (_, i) => `M${i * 5} 72v${i % 10 ? (i % 2 ? 4 : 7) : 10}`);

const TOES = [
  { id: "big", d: "M76 -13H93.2", w: 13.6 },
  { id: "second", d: "M77 -1.7L91.4 -2", w: 8.8 },
  { id: "third", d: "M75 7L86.4 6.8", w: 8 },
  { id: "fourth", d: "M71 14.2L80.6 14.4", w: 7.2 },
  { id: "little", d: "M65 19L73.6 20", w: 6.6 },
];

export function Board({ mm, size, open }: { mm: number; size: Size; open: boolean }) {
  const long = size.inner + WALL;
  const strapX = 0.4 * long - WALL / 2;
  const strapW = 0.125 * long;
  const top = -0.172 * long - WALL / 2;
  const bottom = 0.205 * long + WALL / 2;
  const inner = stretch(INNER_SIDE, size.inner);
  const outer = stretch(OUTER_SIDE, size.inner);
  return (
    <svg
      className={`${s.board} ${open ? s.open : s.closed}`}
      viewBox="-14 -68 262 162"
      role="img"
      aria-label={`A foot of ${mm} millimetres inside a shoe that is ${size.inner} millimetres long`}
    >
      <defs>
        <clipPath id="ks-room">
          <rect x={mm} y="-70" width={Math.max(0, size.inner - mm + WALL)} height="140" />
        </clipPath>
      </defs>

      <path className={s.ticks} d={TICKS.join("")} />
      <rect className={s.roomMark} x={mm} y="72" width={size.inner - mm} height="10" />
      {[50, 100, 150, 200].map((n) => (
        <text key={n} className={s.tickText} x={n} y="93">
          {n}
        </text>
      ))}
      <text className={s.tickText} x="0" y="93">
        0
      </text>

      <path className={s.toeStop} d={`M${mm} -66V82`} />

      <path className={s.insole} d={inner} />
      <path className={s.insole} d={outer} />
      <g clipPath="url(#ks-room)">
        <path className={s.room} d={inner} />
        <path className={s.room} d={outer} />
      </g>

      <g transform={`scale(${mm / 100})`}>
        <path
          className={s.skin}
          d="M14 -12.6C28 -14 36 -10.4 46 -12C58 -14 64 -19.8 75 -19.8C83 -19.8 85 -14 84 -8L79 13C76 20 71 22.4 63 21.4C50 20 36 14 14 12.8C5 12.4 0 7 0 0C0 -7 5 -12 14 -12.6Z"
        />
        {TOES.map((toe) => (
          <path key={toe.id} className={s.toe} d={toe.d} strokeWidth={toe.w} />
        ))}
        <ellipse className={s.nail} cx="94.6" cy="-13" rx="3.2" ry="3.9" />
      </g>

      <g className={s.outerSide}>
        <path className={s.wall} strokeWidth={WALL} d={outer} />
      </g>
      <g className={s.innerSide}>
        <path className={s.wall} strokeWidth={WALL} d={inner} />
        <g className={s.strap}>
          <rect
            className={s.strapBand}
            x={strapX}
            y={top}
            width={strapW}
            height={bottom - top}
            rx="3"
          />
          <path
            className={s.stitch}
            d={`M${strapX + 3.4} ${top + 4}V${bottom - 4}M${strapX + strapW - 3.4} ${top + 4}V${bottom - 4}`}
          />
          <circle className={s.stud} cx={strapX + strapW / 2} cy={bottom - 9} r="4" />
        </g>
      </g>
    </svg>
  );
}
