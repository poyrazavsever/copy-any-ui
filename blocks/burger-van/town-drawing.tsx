import type { RefObject } from "react";
import s from "./burger-van.module.css";
import type { DayId } from "./data";
import { type Point, TOWN } from "./streets";

const ROADS =
  "M-40 185 L130 172 L420 150 L836 128 H1480 M-40 500 H1480 M130 172 V500 M405 -20 L420 150 L462 500 L476 680 M836 128 V680 M1080 128 V500 M1350 128 V500";
const RIVER = "M612 -40 C570 90 690 170 668 300 S 590 480 690 680";

const TREES: [number, number, number][] = [
  [206, 252, 26],
  [262, 236, 18],
  [218, 398, 20],
  [352, 414, 28],
  [350, 250, 22],
];

type Props = {
  vanRef: RefObject<SVGGElement | null>;
  vanAt: string;
  side: 1 | -1;
  parked: boolean;
  sign: Point;
  words: string;
  onPick: (id: DayId) => void;
};

/** The town from above. The week strip does the same job for keyboards and screen readers. */
export function TownDrawing({ vanRef, vanAt, side, parked, sign, words, onPick }: Props) {
  const spot = (id: DayId) => ({ className: s.place, onClick: () => onPick(id) });
  const signWidth = words.length * 15.1 + 28;
  return (
    <svg
      className={s.drawing}
      viewBox={`0 0 ${TOWN.w} ${TOWN.h}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={RIVER} className={s.river} />
      <path d={RIVER} className={s.ripple} />

      {/* the park */}
      <g {...spot("sun")}>
        <path d="M178 212 L382 197 L408 452 H178 Z" className={s.ground} />
        <path d="M275 206 C275 300 330 330 300 452" className={s.footpath} />
        {TREES.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className={s.tree} />
        ))}
        <text x={232} y={330}>
          Park
        </text>
      </g>

      {/* the square */}
      <g {...spot("fri")}>
        <path d="M480 200 H584 L562 450 H508 Z" className={s.paving} />
        <circle cx={536} cy={256} r={26} className={s.fountain} />
        <circle cx={536} cy={256} r={12} className={s.paving} />
        <text x={534} y={424}>
          Square
        </text>
      </g>

      {/* the brewery */}
      <g {...spot("wed")}>
        <path d="M196 640 V572 H388 V640 Z" className={s.house} />
        <circle cx={232} cy={612} r={18} className={s.stone} />
        <circle cx={278} cy={612} r={18} className={s.stone} />
        <text x={342} y={618} className={s.onHouse}>
          Brewery
        </text>
      </g>

      {/* the station */}
      <g {...spot("tue")}>
        <path d="M880 24 H1480" className={s.sleepers} />
        <path d="M880 16 H1480 M880 32 H1480" className={s.rails} />
        <path d="M1040 46 H1312 V80 H1040 Z" className={s.house} />
        <text x={1094} y={71} className={s.onHouse}>
          Station
        </text>
      </g>

      {/* the pitch */}
      <g {...spot("sat")}>
        <path d="M1132 180 H1298 V448 H1132 Z" className={s.ground} />
        <path
          d="M1144 192 H1286 V436 H1144 Z M1144 314 H1286 M1185 192 V222 H1245 V192 M1185 436 V406 H1245 V436"
          className={s.chalk}
        />
        <circle cx={1215} cy={314} r={30} className={s.chalk} />
        <text x={1215} y={370}>
          Pitch
        </text>
      </g>

      {/* our yard */}
      <g {...spot("mon")}>
        <path d="M-10 262 H72 V418 H-10 Z" className={s.house} />
        <text x={38} y={347} className={s.onHouse}>
          Yard
        </text>
      </g>

      {/* the boathouse */}
      <g {...spot("thu")}>
        <path d="M716 356 H778 V432 H716 Z" className={s.house} />
        <path d="M716 394 H778" className={s.ridge} />
      </g>

      <path d={ROADS} className={s.road} />
      <path d={ROADS} className={s.lane} />
      <text x={0} y={0} transform="translate(655 372) rotate(98)" className={s.water}>
        River Stave
      </text>

      <g ref={vanRef} transform={vanAt}>
        <g transform={`scale(1 ${side})`}>
          <g className={parked && words !== "Day off" ? s.hatchOpen : s.hatch}>
            <path d="M-54 24 H20 V66 H-54 Z" fill="#fff" />
            <path
              d="M-54 24 h10.6 v42 h-10.6 Z M-32.9 24 h10.6 v42 h-10.6 Z M-11.7 24 h10.6 v42 h-10.6 Z M9.4 24 H20 v42 H9.4 Z"
              fill="#c5221c"
            />
          </g>
        </g>
        <path d="M44 -34 h8 v68 h-8 Z" fill="#c5221c" />
        <path d="M28 -28 H54 Q68 -28 68 -14 V14 Q68 28 54 28 H28 Z" fill="#c5221c" />
        <path d="M42 -21 Q55 -20 56 -12 V12 Q55 20 42 21 Z" fill="#3a1d12" />
        <rect x={-66} y={-28} width={98} height={56} rx={5} fill="#fff" />
        <circle cx={-18} cy={0} r={22} fill="#c5221c" />
        <circle cx={-18} cy={0} r={18.5} fill="#e0962a" />
        <g fill="#fff">
          <ellipse cx={-25} cy={-6} rx={3} ry={1.8} transform="rotate(30 -25 -6)" />
          <ellipse cx={-14} cy={-9} rx={3} ry={1.8} transform="rotate(-20 -14 -9)" />
          <ellipse cx={-17} cy={1} rx={3} ry={1.8} />
          <ellipse cx={-26} cy={7} rx={3} ry={1.8} transform="rotate(-40 -26 7)" />
          <ellipse cx={-9} cy={7} rx={3} ry={1.8} transform="rotate(50 -9 7)" />
        </g>
      </g>

      <g transform={`translate(${sign.x} ${sign.y})`}>
        <g className={parked ? s.signUp : s.sign}>
          <rect x={-signWidth / 2} y={-26} width={signWidth} height={52} fill="#fff" />
          <text y={9}>{words}</text>
        </g>
      </g>
    </svg>
  );
}
