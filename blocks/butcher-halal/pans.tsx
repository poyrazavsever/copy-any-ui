import type { ReactNode } from "react";
import s from "./butcher-halal.module.css";
import type { DishId } from "./data";

/** Eight pots and pans from straight above, on a 200 grid. The light comes from the top left. */
const IRON = "#0b211b";
const IRON_IN = "#1d3a31";
const STEEL = "#dbe6e1";
const STEEL_IN = "#b3c7be";
const BRASS = "#d39a35";
const BROWN = "#8a4128";
const BROWN_LIGHT = "#b0623f";
const CREAM = "#fdeed6";
const LEAF = "#2f8f4e";

const grains = (n: number, r: number, from: number) =>
  Array.from({ length: n }, (_, i) => {
    const k = i * 2 + from;
    const a = k * 2.39996;
    const d = Math.sqrt((i + 0.5) / n) * r;
    const x = 100 + Math.cos(a) * d;
    const y = 100 + Math.sin(a) * d;
    const t = k * 1.3;
    return `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(t) * 8).toFixed(1)} ${(Math.sin(t) * 8).toFixed(1)}`;
  }).join("");

const RICE_WHITE = grains(70, 55, 0);
const RICE_GOLD = grains(46, 54, 1);
const CRIMPS = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  return { x: Math.round(100 + Math.cos(a) * 60), y: Math.round(100 + Math.sin(a) * 60) };
});

const Ears = ({ fill }: { fill: string }) => (
  <g fill="none" stroke={fill} strokeWidth="9">
    <rect x="8" y="78" width="40" height="44" rx="14" />
    <rect x="152" y="78" width="40" height="44" rx="14" />
  </g>
);

const Leaf = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <path
    d="M-10 0C-5-7 5-7 10 0C5 7-5 7-10 0Z"
    fill={LEAF}
    transform={`translate(${x} ${y}) rotate(${r})`}
  />
);

const Chunk = ({ x, y, r, w = 26 }: { x: number; y: number; r: number; w?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-w / 2} y={-w / 2 + 2} width={w} height={w * 0.86} rx="7" fill="#5f2817" />
    <rect x={-w / 2} y={-w / 2} width={w} height={w * 0.8} rx="7" fill={BROWN_LIGHT} />
  </g>
);

const CHOP = "M-24-3C-24-20-4-25 8-17C20-9 20 11 8 18C-6 26-24 14-24-3Z";

const PANS: Record<DishId, ReactNode> = {
  biryani: (
    <>
      <Ears fill={BRASS} />
      <circle cx="100" cy="100" r="73" fill={BRASS} />
      <circle cx="100" cy="100" r="64" fill="#94641a" />
      <circle cx="101" cy="102" r="61" fill="#f3cf7c" />
      <g fill="none" strokeWidth="4.6" strokeLinecap="round">
        <path d={RICE_WHITE} stroke="#fff8e6" />
        <path d={RICE_GOLD} stroke="#eda81c" />
      </g>
      <Chunk x={80} y={78} r={18} />
      <Chunk x={124} y={90} r={-24} />
      <Chunk x={92} y={126} r={40} />
      <Leaf x={106} y={66} r={30} />
      <Leaf x={66} y={106} r={-50} />
      <Leaf x={128} y={124} r={-20} />
    </>
  ),
  tagine: (
    <>
      <circle cx="100" cy="100" r="78" fill="#6f0b2a" />
      <circle cx="100" cy="100" r="70" fill="#a3143f" />
      <path d="M100 100L36.6 129.6A70 70 0 0 1 129.6 36.6Z" fill="#c93762" />
      <circle cx="100" cy="100" r="56" fill="none" stroke="#fff" strokeWidth="3.5" />
      <circle
        cx="100"
        cy="100"
        r="44"
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        strokeDasharray="0 15.36"
        strokeLinecap="round"
      />
      <circle cx="103" cy="105" r="20" fill="#6f0b2a" />
      <circle cx="100" cy="100" r="19" fill="#fff" />
      <circle cx="102" cy="102" r="12" fill="#e3ebe7" />
    </>
  ),
  kofta: (
    <>
      <rect
        x="150"
        y="26"
        width="19"
        height="72"
        rx="9"
        fill={IRON}
        transform="rotate(45 159 62)"
      />
      <circle cx="94" cy="106" r="73" fill={IRON} />
      <circle cx="94" cy="106" r="62" fill={IRON_IN} />
      <g transform="rotate(-28 94 106)">
        {[62, 87, 112, 137].map((y, i) => (
          <g key={y}>
            <rect
              x={i % 3 ? 48 : 60}
              y={y + 3}
              width={i % 3 ? 92 : 68}
              height="18"
              rx="9"
              fill="#4d1f12"
            />
            <rect
              x={i % 3 ? 48 : 60}
              y={y}
              width={i % 3 ? 92 : 68}
              height="18"
              rx="9"
              fill={BROWN}
            />
            <rect
              x={i % 3 ? 56 : 68}
              y={y + 4}
              width={i % 3 ? 58 : 38}
              height="4.5"
              rx="2.2"
              fill="#c47a54"
            />
          </g>
        ))}
      </g>
    </>
  ),
  karahi: (
    <>
      <Ears fill={IRON} />
      <circle cx="100" cy="100" r="76" fill={IRON} />
      <circle cx="100" cy="100" r="66" fill={IRON_IN} />
      <circle cx="102" cy="103" r="56" fill="#b32c17" />
      <circle cx="98" cy="98" r="50" fill="#d2452a" />
      {[
        [80, 78, 20],
        [120, 82, -30],
        [100, 108, 8],
        [70, 114, -40],
        [130, 120, 34],
      ].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="-15" y="-9" width="30" height="24" rx="10" fill="#a85a26" />
          <rect x="-15" y="-12" width="30" height="24" rx="10" fill="#f0b377" />
        </g>
      ))}
      <g fill="none" stroke={LEAF} strokeWidth="6.5" strokeLinecap="round">
        <path d="M88 60Q104 54 116 62" />
        <path d="M88 138Q104 144 116 134" />
      </g>
    </>
  ),
  roast: (
    <>
      <rect x="4" y="80" width="192" height="40" rx="12" fill={STEEL_IN} />
      <rect x="16" y="34" width="168" height="132" rx="20" fill={STEEL} />
      <rect x="26" y="44" width="148" height="112" rx="13" fill="#93aaa0" />
      <rect x="29" y="48" width="145" height="108" rx="11" fill={STEEL_IN} />
      <path d="M142 88L164 76" stroke={CREAM} strokeWidth="11" strokeLinecap="round" />
      <path
        d="M40 106C36 76 62 56 90 60C114 63 128 76 148 80C154 82 156 92 150 96C134 106 122 136 90 142C62 147 43 134 40 106Z"
        fill="#5f2817"
      />
      <path
        d="M40 101C36 72 62 53 90 57C114 60 128 73 148 77C154 79 156 88 150 92C134 101 122 130 90 136C62 141 43 129 40 101Z"
        fill={BROWN_LIGHT}
      />
      <g fill="none" stroke={BROWN} strokeWidth="4.5" strokeLinecap="round">
        <path d="M62 74L76 122" />
        <path d="M84 70L98 118" />
        <path d="M108 74L117 104" />
      </g>
      <circle cx="146" cy="132" r="13" fill="#f0c04c" />
      <circle cx="118" cy="144" r="9" fill="#f0c04c" />
      <circle cx="158" cy="108" r="9" fill="#f0c04c" />
    </>
  ),
  soup: (
    <>
      <Ears fill="#a3143f" />
      <circle cx="100" cy="100" r="74" fill="#a3143f" />
      <circle cx="100" cy="100" r="65" fill="#fff" />
      <circle cx="102" cy="104" r="58" fill="#d99a35" />
      <circle cx="99" cy="99" r="55" fill="#f0bc55" />
      {[
        [78, 84],
        [120, 112],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 3} r="22" fill="#a96a20" />
          <circle cx={x} cy={y} r="22" fill={BROWN_LIGHT} />
          <circle cx={x} cy={y} r="10" fill={CREAM} />
          <circle cx={x} cy={y} r="4.5" fill="#c98a78" />
        </g>
      ))}
      <circle cx="116" cy="72" r="9" fill="#e06a1f" />
      <circle cx="84" cy="128" r="9" fill="#e06a1f" />
      <circle cx="60" cy="112" r="7" fill="#e06a1f" />
      <Leaf x={134} y={84} r={50} />
      <Leaf x={102} y={140} r={-20} />
    </>
  ),
  chops: (
    <>
      <rect
        x="150"
        y="16"
        width="19"
        height="72"
        rx="9"
        fill={IRON}
        transform="rotate(45 159 52)"
      />
      <rect x="26" y="40" width="132" height="132" rx="22" fill={IRON} />
      <rect x="36" y="50" width="112" height="112" rx="14" fill={IRON_IN} />
      <path
        d="M50 54V158M64 54V158M78 54V158M92 54V158M106 54V158M120 54V158M134 54V158"
        stroke={IRON}
        strokeWidth="5"
      />
      {[
        [66, 84, 0],
        [112, 104, 12],
        [66, 136, -6],
      ].map(([x, y, r]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M8-8L40-20" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
          <path d={CHOP} fill="#f3c9a0" />
          <path d={CHOP} fill={BROWN} transform="translate(-1 1) scale(.78)" />
          <path
            d="M-13-9L-9 12M-3-12L1 14M7-9L9 8"
            stroke="#431a0e"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      ))}
    </>
  ),
  pie: (
    <>
      <circle cx="100" cy="100" r="77" fill={STEEL} />
      <circle cx="102" cy="103" r="68" fill={STEEL_IN} />
      <circle cx="101" cy="104" r="65" fill="#a8682a" />
      {CRIMPS.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8.6" fill="#e5a94e" />
      ))}
      <circle cx="100" cy="100" r="55" fill="#d4933a" />
      <circle cx="98" cy="98" r="53" fill="#f0bf6b" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <path
          key={r}
          d="M100 86C105 78 105 66 100 58C95 66 95 78 100 86Z"
          fill="#8a4a1c"
          transform={`rotate(${r} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="6" fill="#8a4a1c" />
    </>
  ),
};

export function Pan({ id }: { id: DishId }) {
  return (
    <svg className={s.pan} viewBox="0 0 200 200" aria-hidden="true">
      <ellipse className={s.panShade} cx="108" cy="112" rx="78" ry="77" />
      {PANS[id]}
    </svg>
  );
}
