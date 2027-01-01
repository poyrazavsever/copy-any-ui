import type { CSSProperties } from "react";
import s from "./house-painter.module.css";

/** The drawing is 1600 wide; wall, ceiling and floor run on past both ends for wide screens. */
const STRIPS = [-200, 467, 1134];
const OUTER = { x: -900, width: 3400 };

/** The living room. Walls, ceiling and woodwork come from outside; the furniture stays what it is. */
export function Room({
  wall,
  before,
  turn,
  ceiling,
  wood,
  tint,
  sky,
  light,
}: {
  wall: string;
  before: string;
  turn: number;
  ceiling: string;
  wood: string;
  tint: string;
  sky: string;
  light: number;
}) {
  const sun = Math.max(0, 1 - light * 1.05);
  const lamp = Math.max(0, (light - 0.72) / 0.28);
  return (
    <svg
      className={s.room}
      viewBox="0 0 1600 820"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="lamp-glow">
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#ffd98a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect {...OUTER} y="84" height="560" fill={before} />
      {/* Past the roller there is only the new colour */}
      <path d="M-900 84H-200V644H-900ZM1800 84H2500V644H1800Z" fill={wall} />
      <g key={turn} className={turn ? s.coats : undefined}>
        {STRIPS.map((x) => (
          <rect key={x} x={x} y="84" width="668" height="560" fill={wall} />
        ))}
      </g>

      <rect {...OUTER} height="72" className={s.slow} style={{ fill: ceiling }} />
      <rect {...OUTER} y="68" height="18" className={s.slow} style={{ fill: wood }} />
      <rect {...OUTER} y="84" height="3" fill="#14171a" opacity="0.14" />

      {/* Floor */}
      <rect {...OUTER} y="676" height="144" fill="#d3a674" />
      <path d="M-900 708H2500M-900 756H2500" stroke="#b98a58" strokeWidth="2.500" />
      <path
        d="M-120 676V708M-60 756V820M1700 676V708M260 676V708M1010 676V708M560 708V756M1330 708V756M190 756V820M880 756V820"
        stroke="#b98a58"
        strokeWidth="2.500"
      />
      <g className={s.slow} style={{ fill: wood }}>
        <rect {...OUTER} y="640" height="37" />
      </g>
      <rect {...OUTER} y="640" height="3" fill="#14171a" opacity="0.12" />
      <rect {...OUTER} y="674" height="4" fill="#14171a" opacity="0.2" />
      {/* Sun on the floor, moving as the day goes */}
      <path
        d="M1120 678L1290 678L1180 820L930 820ZM1306 678L1440 678L1420 820L1204 820Z"
        fill="#fffbe8"
        style={{ opacity: sun * 0.75, transform: `translateX(${Math.round(light * -260)}px)` }}
      />

      {/* Window */}
      <g>
        <rect x="1118" y="150" width="326" height="420" className={s.slow} style={{ fill: wood }} />
        <rect
          x="1118"
          y="150"
          width="326"
          height="420"
          fill="none"
          stroke="#14171a"
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        <rect x="1140" y="172" width="282" height="376" fill={sky} />
        <path
          d="M1140 470C1190 436 1236 452 1280 440C1330 424 1380 440 1422 426V548H1140Z"
          fill="#6f9468"
        />
        <path d="M1172 548V404L1206 376L1240 404V548Z" fill="#f4efe6" />
        <path d="M1162 408L1206 370L1250 408Z" fill="#a84531" />
        <g className={s.slow} style={{ fill: wood }}>
          <rect x="1274" y="172" width="14" height="376" />
          <rect x="1140" y="290" width="282" height="12" />
          <rect x="1100" y="560" width="362" height="24" />
        </g>
        <rect x="1100" y="584" width="362" height="5" fill="#14171a" opacity="0.18" />
      </g>

      {/* Sofa */}
      <ellipse cx="612" cy="724" rx="330" ry="14" fill="#14171a" opacity="0.2" />
      <g>
        <path
          d="M352 650L338 724M872 650L886 724"
          stroke="#2b2019"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <rect x="352" y="452" width="520" height="170" rx="26" fill="#a3603a" />
        <path d="M612 456V600" stroke="#814826" strokeWidth="4" />
        <rect x="348" y="562" width="528" height="66" rx="16" fill="#bb7448" />
        <path d="M612 564V626" stroke="#8d5029" strokeWidth="4" />
        <rect x="340" y="618" width="544" height="40" rx="10" fill="#8f5130" />
        <rect x="312" y="514" width="62" height="146" rx="26" fill="#b26b41" />
        <rect x="850" y="514" width="62" height="146" rx="26" fill="#96552f" />
        <rect
          x="716"
          y="476"
          width="112"
          height="104"
          rx="16"
          transform="rotate(9 772 528)"
          fill="#f7f4ee"
        />
      </g>

      {/* Lamp */}
      <g>
        <ellipse cx="1004" cy="730" rx="48" ry="9" fill="#22262a" />
        <rect x="1000" y="330" width="8" height="400" fill="#22262a" />
        <path d="M966 246H1042L1074 344H934Z" fill="#fbf7ee" />
        <path d="M1042 246L1074 344H1028L1016 246Z" fill="#14171a" opacity="0.07" />
      </g>

      {/* Roller: a third of the wall wide, three passes */}
      {turn > 0 && (
        <g key={`roller ${turn}`} className={s.roller}>
          <path
            d="M630 0H690V112H334V190"
            fill="none"
            stroke="#c3c9cd"
            strokeWidth="14"
            strokeLinejoin="round"
          />
          <rect x="312" y="178" width="44" height="240" rx="16" fill="#22262a" />
          <rect x="6" y="-44" width="655" height="88" rx="18" fill={wall} />
          <rect
            x="6"
            y="-44"
            width="655"
            height="88"
            rx="18"
            fill="none"
            stroke="#14171a"
            strokeOpacity="0.28"
            strokeWidth="3"
          />
          <rect x="24" y="-30" width="619" height="14" rx="7" fill="#fff" opacity="0.4" />
        </g>
      )}

      <rect {...OUTER} height="820" style={{ fill: tint, mixBlendMode: "multiply" }} />
      <circle
        cx="1004"
        cy="330"
        r="420"
        fill="url(#lamp-glow)"
        style={{ opacity: lamp } as CSSProperties}
      />
      <path d="M966 246H1042L1074 344H934Z" fill="#fff3cf" style={{ opacity: lamp }} />
    </svg>
  );
}
