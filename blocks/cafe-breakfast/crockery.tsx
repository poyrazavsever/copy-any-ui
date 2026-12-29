import type { ReactNode } from "react";
import type { DishId } from "./table";

/*
 * Fourteen small plates seen from straight above, drawn once as symbols and reused everywhere.
 * Every plate is a circle of radius 48 around 0,0. Light comes from the top left.
 */

const at = (deg: number, d: number) => {
  const a = (deg * Math.PI) / 180;
  return [Math.round(Math.cos(a) * d * 10) / 10, Math.round(Math.sin(a) * d * 10) / 10];
};
const around = (n: number, start = 0) =>
  Array.from({ length: n }, (_, i) => Math.round((start + (i * 360) / n) * 10) / 10);

/** A piece of food with its own short shadow. */
function Piece({ x = 0, y = 0, turn = 0, d, children }: PieceProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={d} transform={`translate(1.8 2.4) rotate(${turn})`} fill="#3b1d0f" opacity=".2" />
      <g transform={`rotate(${turn})`}>{children}</g>
    </g>
  );
}
type PieceProps = { x?: number; y?: number; turn?: number; d: string; children: ReactNode };

const disc = (r: number) => `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`;
const oval = (rx: number, ry: number) =>
  `M${-rx} 0A${rx} ${ry} 0 1 0 ${rx} 0A${rx} ${ry} 0 1 0 ${-rx} 0Z`;
const slab = (w: number, h: number, r: number) =>
  `M${-w / 2 + r} ${-h / 2}H${w / 2 - r}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + r}V${h / 2 - r}Q${w / 2} ${h / 2} ${w / 2 - r} ${h / 2}H${-w / 2 + r}Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - r}V${-h / 2 + r}Q${-w / 2} ${-h / 2} ${-w / 2 + r} ${-h / 2}Z`;

const Flat = () => (
  <>
    <circle r="48" fill="#fff" />
    <circle r="36" fill="#d3dfe7" />
    <circle cx=".9" cy="1.1" r="35" fill="#f3f7fa" />
  </>
);

const Bowl = ({ fill }: { fill: string }) => (
  <>
    <circle r="48" fill="#fff" />
    <circle r="41" fill="#c4d3dd" />
    <circle cx="1" cy="1.3" r="39.6" fill={fill} />
  </>
);

const OLIVES = [
  [-20, -18, 30],
  [3, -25, 100],
  [23, -12, 60],
  [-28, 5, 80],
  [-5, -4, 20],
  [16, 8, 130],
  [-15, 22, 150],
  [7, 27, 10],
  [29, 14, 95],
];

const HEXES = [[0, 0], ...around(6, 30).map((a) => at(a, 13))];
const hex = around(6)
  .map((a) => at(a, 6.4).join(" "))
  .join("L");

const LOAF = "M-14 15V-1C-21-4-20-17-8-17H8C20-17 21-4 14-1V15Q14 18 11 18H-11Q-14 18-14 15Z";

const CUBES = [
  [-22, -14, 20],
  [-5, -24, 50],
  [14, -20, 8],
  [26, -4, 35],
  [-26, 6, 70],
  [-8, -6, 12],
  [9, -2, 62],
  [-14, 20, 40],
  [4, 16, 24],
  [21, 15, 78],
  [5, 30, 4],
];

const ART: Record<DishId, ReactNode> = {
  eggs: (
    <>
      <path d={slab(100, 24, 9)} fill="#2c2b33" />
      <path d={slab(94, 10, 4)} fill="#ffc21c" opacity=".9" />
      <circle r="45" fill="#2c2b33" />
      <circle r="39.5" fill="#1f1e25" />
      <circle cx=".8" cy="1" r="38.4" fill="#3b3a44" />
      <g fill="#e2bd84">
        <circle cx="-11" cy="-8" r="21.4" />
        <circle cx="13" cy="8" r="21.4" />
        <circle cx="-13" cy="14" r="13.4" />
        <circle cx="13" cy="-14" r="13.4" />
      </g>
      <g fill="#fffdf7">
        <circle cx="-11" cy="-8" r="20" />
        <circle cx="13" cy="8" r="20" />
        <circle cx="-13" cy="14" r="12" />
        <circle cx="13" cy="-14" r="12" />
      </g>
      <g fill="#e9e2d2">
        <circle cx="-10" cy="-6.6" r="11.4" />
        <circle cx="14" cy="9.4" r="11.4" />
      </g>
      <g fill="#ffab00">
        <circle cx="-11" cy="-8" r="10.8" />
        <circle cx="13" cy="8" r="10.8" />
      </g>
      <g fill="#fff" opacity=".75">
        <ellipse cx="-14.5" cy="-12" rx="3" ry="2" transform="rotate(-40 -14.5 -12)" />
        <ellipse cx="9.5" cy="4" rx="3" ry="2" transform="rotate(-40 9.5 4)" />
      </g>
    </>
  ),
  bread: (
    <>
      <Flat />
      {[
        [-13, -9, -28],
        [2, 0, -4],
        [16, 10, 22],
      ].map(([x, y, turn]) => (
        <Piece key={x} x={x} y={y} turn={turn} d={LOAF}>
          <path d={LOAF} fill="#a95e22" />
          <path d={LOAF} fill="#f6dfb2" transform="scale(.83)" />
          <g fill="#e2c08a">
            <ellipse cx="-5" cy="-6" rx="2.4" ry="1.6" />
            <ellipse cx="6" cy="-2" rx="1.8" ry="1.3" />
            <ellipse cx="-3" cy="6" rx="1.8" ry="1.2" />
          </g>
        </Piece>
      ))}
    </>
  ),
  boiled: (
    <>
      <Flat />
      {around(4, 45).map((a) => {
        const [x, y] = at(a, 18);
        return (
          <Piece key={a} x={x} y={y} turn={a} d={oval(15, 11.5)}>
            <path d={oval(15, 11.5)} fill="#e4dccb" />
            <path d={oval(14, 10.6)} fill="#fffdf6" />
            <circle cx="-2" r="6.8" fill="#ffab00" />
          </Piece>
        );
      })}
    </>
  ),
  olives: (
    <>
      <Bowl fill="#d9d3a0" />
      {OLIVES.map(([x, y, turn], i) => (
        <Piece key={`${x} ${y}`} x={x} y={y} turn={turn} d={oval(10.4, 8.4)}>
          <path d={oval(10.4, 8.4)} fill={i % 3 === 1 ? "#4b2438" : "#7f9128"} />
          <circle cx="6" r="2" fill={i % 3 === 1 ? "#2d1220" : "#4f5c12"} />
          <ellipse cx="-3" cy="-3" rx="3" ry="1.4" fill="#fff" opacity=".4" />
        </Piece>
      ))}
    </>
  ),
  cheese: (
    <>
      <Flat />
      <circle cx="1" cy="1" r="31" fill="#d6cf68" />
      {[
        [-13, -11, -18],
        [11, -9, 12],
        [-9, 12, 8],
        [14, 13, -14],
      ].map(([x, y, turn]) => (
        <Piece key={x} x={x} y={y} turn={turn} d={slab(23, 19, 2)}>
          <path d={slab(23, 19, 2)} fill="#dfd8c4" />
          <path d={slab(22, 17.4, 2)} transform="translate(-.5 -.8)" fill="#fffefa" />
          <path
            d="M-5-3l4 2M3 2l3-3M-3 4l2 1"
            stroke="#5d8a35"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Piece>
      ))}
    </>
  ),
  halloumi: (
    <>
      <Flat />
      {[
        [-9, -16, -8],
        [2, 0, 4],
        [8, 17, -5],
      ].map(([x, y, turn]) => (
        <Piece key={x} x={x} y={y} turn={turn} d={slab(46, 15, 4)}>
          <path d={slab(46, 15, 4)} fill="#d79a45" />
          <path d={slab(44, 13, 3)} fill="#f7d68c" />
          <path
            d="M-15-6.5L-11 6.5M-5-6.5L-1 6.5M5-6.5L9 6.5M15-6.5L19 6.5"
            stroke="#94501c"
            strokeWidth="2.6"
          />
        </Piece>
      ))}
    </>
  ),
  tomatoes: (
    <>
      <Flat />
      {around(6, 10).map((a) => {
        const [x, y] = at(a, 20);
        return (
          <Piece key={a} x={x} y={y} turn={a} d={disc(13)}>
            <circle r="13" fill="#c9261b" />
            <circle r="11.3" fill="#f0583f" />
            <g fill="#ffb08d">
              {around(3).map((b) => (
                <ellipse key={b} cx="6" rx="3.6" ry="4.4" transform={`rotate(${b})`} />
              ))}
            </g>
          </Piece>
        );
      })}
    </>
  ),
  cucumber: (
    <>
      <Flat />
      {[...around(6).map((a) => at(a, 20)), [0, 0]].map(([x, y]) => (
        <Piece key={`${x} ${y}`} x={x} y={y} turn={x} d={disc(12.4)}>
          <circle r="12.4" fill="#2f7436" />
          <circle r="10.8" fill="#dcefad" />
          <g fill="#a9cf72">
            {around(5).map((b) => (
              <ellipse key={b} cx="5" rx="2.6" ry="1.3" transform={`rotate(${b})`} />
            ))}
          </g>
        </Piece>
      ))}
    </>
  ),
  potatoes: (
    <>
      <Flat />
      {CUBES.map(([x, y, turn], i) => (
        <Piece key={`${x} ${y}`} x={x} y={y} turn={turn} d={slab(15, 14, 3)}>
          <path d={slab(15, 14, 3)} fill="#b8691a" />
          <path d={slab(12.6, 11.6, 2.4)} fill={i % 3 ? "#f2b542" : "#e6a02f"} />
        </Piece>
      ))}
    </>
  ),
  pancakes: (
    <>
      <Flat />
      <Piece x={2} y={3} d={disc(33)}>
        <circle r="33" fill="#b9722a" />
      </Piece>
      <Piece x={-1} y={-1} d={disc(32)}>
        <circle r="32" fill="#f0c988" />
        <circle r="29" fill="#d28a3a" />
      </Piece>
      <path
        d="M-17-9C-13-21 7-22 16-13C25-5 22 6 15 10C12 13 14 21 9 22C4 22 6 14 0 14C-7 14-6 24-12 22C-17 19-11 12-16 7C-20 3-20-3-17-9Z"
        fill="#7f3a0c"
        opacity=".85"
      />
      <Piece x={1} y={-3} turn={18} d={slab(16, 15, 2.5)}>
        <path d={slab(16, 15, 2.5)} fill="#f1c74c" />
        <path d={slab(14.4, 13, 2)} transform="translate(-.6 -.8)" fill="#ffeb9c" />
      </Piece>
    </>
  ),
  honey: (
    <>
      <Bowl fill="#e58f06" />
      <Piece x={1} y={1} turn={12} d={slab(46, 42, 6)}>
        <path d={slab(46, 42, 6)} fill="#c67202" />
        <path d={slab(44, 39.5, 5)} transform="translate(-.6 -1)" fill="#ffc63b" />
        <g fill="#ea9a10">
          {HEXES.map(([x, y]) => (
            <path key={`${x} ${y}`} d={`M${hex}Z`} transform={`translate(${x} ${y})`} />
          ))}
        </g>
      </Piece>
      <path
        d="M-33-10A35 35 0 0 1-20-28"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity=".6"
      />
    </>
  ),
  jam: (
    <>
      <Bowl fill="#8b0f2e" />
      {[
        [-16, -12],
        [11, -18],
        [-7, 14],
        [19, 10],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="13" fill="#64061d" cx="1" cy="1.4" />
          <circle r="12" fill="#b51a42" />
          <ellipse
            cx="-4"
            cy="-4.5"
            rx="3.6"
            ry="2.2"
            transform="rotate(-40 -4 -4.5)"
            fill="#fff"
            opacity=".55"
          />
        </g>
      ))}
    </>
  ),
  butter: (
    <>
      <Flat />
      <Piece turn={-14} d={slab(46, 30, 3)}>
        <path d={slab(46, 30, 3)} fill="#e9b93c" />
        <path d={slab(44, 26.5, 3)} transform="translate(-.6 -1.4)" fill="#ffe88f" />
        <path d="M9-14.5V12" stroke="#e9b93c" strokeWidth="1.8" />
        <g fill="#fff">
          <circle cx="-12" cy="-6" r="1.6" />
          <circle cx="-4" cy="2" r="1.6" />
          <circle cx="-14" cy="5" r="1.6" />
          <circle cx="1" cy="-7" r="1.6" />
          <circle cx="16" cy="-2" r="1.6" />
        </g>
      </Piece>
    </>
  ),
  orange: (
    <>
      <Flat />
      {around(4, 20).map((a) => {
        const [x, y] = at(a, 17);
        return (
          <Piece key={a} x={x} y={y} turn={a} d={disc(16.5)}>
            <circle r="16.5" fill="#f07d05" />
            <circle r="14.6" fill="#ffeac4" />
            <g fill="#ffa127">
              {around(8).map((b) => (
                <path
                  key={b}
                  d="M2.4 0L12.4-3.9A13 13 0 0 1 12.4 3.9Z"
                  transform={`rotate(${b})`}
                />
              ))}
            </g>
          </Piece>
        );
      })}
    </>
  ),
};

/** Put this once at the top of the page; every plate below points at it. */
export function Crockery() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }} focusable="false">
      {(Object.keys(ART) as DishId[]).map((id) => (
        <symbol key={id} id={`cafe-${id}`} viewBox="-50 -50 100 100">
          {ART[id]}
        </symbol>
      ))}
      <symbol id="cafe-cup" viewBox="-50 -50 100 100">
        <circle r="48" fill="#fff" />
        <circle r="37" fill="#d3dfe7" />
        <circle cx=".9" cy="1.1" r="36" fill="#f3f7fa" />
        <path d={disc(28)} transform="translate(3 4)" fill="#3b1d0f" opacity=".2" />
        <path d="M24-7H38Q43-7 43 0T38 7H24Z" fill="#fff" stroke="#c4d3dd" strokeWidth="2" />
        <circle r="28" fill="#fff" />
        <circle r="23.5" fill="#8a3a08" />
        <circle cx=".9" cy="1.2" r="22.2" fill="#c8620f" />
        <path
          d="M-14-8A16 16 0 0 1-4-15.500"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity=".6"
        />
      </symbol>
    </svg>
  );
}

export function PlateArt({ dish, className }: { dish: DishId | "cup"; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-50 -50 100 100" className={className} focusable="false">
      <use href={`#cafe-${dish}`} x="-50" y="-50" width="100" height="100" />
    </svg>
  );
}
