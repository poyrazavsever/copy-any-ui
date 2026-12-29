import type { ReactNode } from "react";
import s from "./lunch-canteen.module.css";
import type { Kind } from "./menu";

/*
 * Fifteen plates seen from straight above, on a 200 x 200 grid. The enamel stays still and only the
 * food turns, so the light always comes from the top left.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Evenly packed grains in a circle, as one path of zero-length round strokes. */
function grains(count: number, radius: number, cx = 100, cy = 100, dash = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996;
    const r = radius * Math.sqrt((i + 0.5) / count);
    const turn = i * 1.7;
    d += `M${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)}l${r1(Math.cos(turn) * dash)} ${r1(Math.sin(turn) * dash)}`;
  }
  return d;
}

function Grains(p: {
  n: number;
  r: number;
  x?: number;
  y?: number;
  w: number;
  c: string;
  dash?: number;
}) {
  return (
    <path
      d={grains(p.n, p.r, p.x, p.y, p.dash)}
      stroke={p.c}
      strokeWidth={p.w}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Leaf({
  x,
  y,
  a = 0,
  k = 1,
  c = "#4d7a26",
}: Record<"x" | "y", number> & Partial<{ a: number; k: number; c: string }>) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>
      <path d="M0-18C12-9 12 8 0 18C-12 8-12-9 0-18Z" fill={c} />
      <path d="M0-11V18" stroke="#dcebb8" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function Lemon({ x, y, r = 19 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 20})`}>
      <circle r="20" fill="#f3c21c" />
      <circle r="16.5" fill="#fff6cf" />
      <circle r="14" fill="#f9dc5c" />
      <path
        d="M-14 0H14M-7-12.1L7 12.1M7-12.1L-7 12.1"
        stroke="#fff6cf"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  );
}

const SAUSAGE = [
  [62, 74],
  [88, 56],
  [119, 58],
  [142, 80],
  [146, 111],
];
const MEATBALLS = [
  [117, 62],
  [145, 86],
  [111, 97],
  [140, 121],
];
const DUMPLINGS = [
  [54, 78],
  [49, 106],
  [61, 132],
  [86, 148],
];
const FRITTERS = [
  [73, 70],
  [122, 63],
  [66, 121],
  [112, 137],
];

const FOOD: Record<string, ReactNode> = {
  "0soup": (
    <>
      <Grains n={26} r={64} w={4} c="#f6b04a" />
      <Grains n={9} r={24} x={80} y={124} w={8} c="#c03a1c" />
      <Lemon x={122} y={82} r={24} />
      <Leaf x={78} y={80} a={-50} k={0.8} />
    </>
  ),
  "0main": (
    <>
      <circle cx="100" cy="100" r="68" fill="#5a3b20" />
      <Grains n={120} r={64} w={8} c="#8d6537" />
      <Grains n={40} r={60} w={5} c="#b08750" />
      {SAUSAGE.map(([x, y]) => (
        <g key={x}>
          <circle cx={x + 2} cy={y + 3} r="18" fill="#3d2614" />
          <circle cx={x} cy={y} r="18" fill="#93301d" />
          <circle cx={x} cy={y} r="14.5" fill="#cf5a3c" />
          <Grains n={7} r={11} x={x} y={y} w={3.2} c="#f0b49b" />
        </g>
      ))}
      <Leaf x={82} y={118} a={60} />
      <Leaf x={100} y={136} a={110} k={0.8} c="#6a9632" />
    </>
  ),
  "0veg": (
    <>
      <circle cx="100" cy="100" r="68" fill="#3c4420" />
      <Grains n={120} r={64} w={8} c="#6d7638" />
      <Grains n={36} r={60} w={5} c="#98a057" />
      {[
        [66, 6],
        [90, -5],
        [114, 7],
        [137, -4],
      ].map(([x, a]) => (
        <g key={x} transform={`translate(${x} 100) rotate(${a})`}>
          <path d="M-10-38C-10-48 10-48 10-38C10-10 5 28 0 48C-5 28-10-10-10-38Z" fill="#ee7a1e" />
          <path
            d="M-6-26H3M-3-8H6M-4 10H2"
            stroke="#b94f0e"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M-4-45L-6-56M3-45L5-57" stroke="#6a9632" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      <g fill="#fff">
        <rect x="70" y="82" width="17" height="17" transform="rotate(18 78 90)" />
        <rect x="104" y="106" width="19" height="19" transform="rotate(-22 113 115)" />
        <rect x="80" y="128" width="16" height="16" transform="rotate(35 88 136)" />
        <rect x="122" y="70" width="15" height="15" transform="rotate(12 129 77)" />
      </g>
    </>
  ),
  "1soup": (
    <>
      <Grains n={30} r={66} w={5} c="#fff3dc" dash={6} />
      <Leaf x={92} y={84} a={-35} k={1.3} />
      <Leaf x={116} y={94} a={48} k={1.3} c="#5f9130" />
      <Leaf x={98} y={118} a={165} k={1.1} />
    </>
  ),
  "1main": (
    <>
      <path
        d="M46 66C66 34 128 30 152 62C176 94 160 142 126 148C100 150 92 118 74 112C52 104 36 86 46 66Z"
        fill="#6b3a1e"
      />
      <path
        d="M36 84C44 62 74 56 90 74C104 92 100 124 82 142C70 154 52 148 42 128C34 112 32 96 36 84Z"
        fill="#f6e2a0"
      />
      <path
        d="M48 88c12-10 26-8 34 4M46 108c12-8 28-6 38 4M54 128c8-6 18-6 26 0"
        stroke="#d9bd68"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <Grains n={26} r={25} x={112} y={151} w={9.5} c="#6f9f2c" />
      <Grains n={12} r={20} x={110} y={148} w={4} c="#a5cb5c" />
      {MEATBALLS.map(([x, y]) => (
        <g key={x}>
          <circle cx={x + 2} cy={y + 3} r="18" fill="#43210f" />
          <circle cx={x} cy={y} r="18" fill="#9a5630" />
          <path
            d={`M${x - 10} ${y - 4}A11 11 0 0 1 ${x - 2} ${y - 11}`}
            stroke="#d7976b"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
    </>
  ),
  "1veg": (
    <>
      {[
        [68, -8],
        [131, 172],
      ].map(([x, a]) => (
        <g key={x} transform={`translate(${x} 100) rotate(${a})`}>
          <path
            d="M0-50C20-60 32-42 29-14C27 16 18 50 0 52C-18 50-27 16-29-14C-32-42-20-60 0-50Z"
            fill="#c42a18"
          />
          <path
            d="M0-39C14-46 22-32 20-12C18 14 12 40 0 42C-12 40-18 14-20-12C-22-32-14-46 0-39Z"
            fill="#f6e6bd"
          />
          <path
            d="M0-50C-2-58 2-64 7-66"
            stroke="#4d7a26"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          <Grains n={22} r={15} x={0} y={-17} w={4.6} c="#fffaf0" dash={6} />
          <Grains n={16} r={12} x={0} y={14} w={4.6} c="#fffaf0" dash={6} />
          <Grains n={5} r={15} x={1} y={-8} w={8} c="#8a5228" />
          <Grains n={4} r={11} x={0} y={14} w={6.5} c="#4a2433" />
        </g>
      ))}
      <Leaf x={100} y={142} a={90} />
    </>
  ),
  "2soup": (
    <>
      <path
        d="M100 100c8-10 24 0 16 16c-10 18-44 12-46-14c-2-32 42-46 66-22"
        stroke="#fffdf3"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <Leaf x={128} y={118} a={35} k={1.1} c="#2f6a2c" />
      <Leaf x={112} y={138} a={95} k={0.9} c="#3f7f34" />
    </>
  ),
  "2main": (
    <>
      <path
        d="M52 60C70 38 104 44 122 40C150 36 164 62 154 86C146 106 122 108 104 116C84 126 56 124 44 104C34 88 40 72 52 60Z"
        fill="#a8651c"
      />
      <path
        d="M54 60C72 40 104 46 122 42C148 38 160 62 151 83C143 101 120 104 102 112C84 121 58 119 47 101C38 87 42 73 54 60Z"
        fill="#e2a240"
      />
      <Grains n={34} r={34} x={86} y={80} w={3.6} c="#f7cf83" />
      <Grains n={16} r={20} x={130} y={70} w={3.6} c="#b97420" />
      <Lemon x={108} y={76} r={19} />
      {[
        [84, 143],
        [108, 132],
        [131, 122],
        [104, 155],
        [128, 146],
        [148, 118],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="13.5" fill="#f7e08e" stroke="#d8b34a" strokeWidth="2.5" />
      ))}
      <Grains n={13} r={30} x={118} y={138} w={4.4} c="#4d7a26" dash={3} />
    </>
  ),
  "2veg": (
    <>
      {[
        [84, 62, 0],
        [66, 112, -14],
        [124, 92, 24],
      ].map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`} strokeLinejoin="round">
          <path d="M0-25L31 23H-31Z" fill="#b06f1f" stroke="#b06f1f" strokeWidth="11" />
          <path d="M0-25L31 23H-31Z" fill="#ecb653" stroke="#ecb653" strokeWidth="6" />
          <path
            d="M-10-5L16 20M-20 11L-10 21M0-20L27 17"
            stroke="#bd7b25"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
      {[
        [106, 148],
        [131, 140],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="13" fill="#4d7a26" />
          <circle cx={x} cy={y} r="10.5" fill="#dcebb0" />
          <Grains n={6} r={6} x={x} y={y} w={2.4} c="#a5c26a" />
        </g>
      ))}
      <circle cx="152" cy="124" r="11" fill="#d63a22" />
      <circle cx="84" cy="158" r="11" fill="#d63a22" />
    </>
  ),
  "3soup": (
    <>
      <Grains n={9} r={50} w={17} c="#fbf6dc" />
      <Grains n={34} r={66} w={4.4} c="#5f8c2c" dash={8} />
    </>
  ),
  "3main": (
    <>
      <path
        d="M74 44C112 26 158 50 166 88C172 126 146 160 112 164C80 166 72 140 74 112C74 88 58 60 74 44Z"
        fill="#9c321a"
      />
      <path
        d="M96 52c26-6 48 10 54 34"
        stroke="#cf6440"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <g fill="#572616">
        <rect x="92" y="66" width="28" height="24" rx="7" transform="rotate(-14 106 78)" />
        <rect x="124" y="88" width="28" height="25" rx="7" transform="rotate(20 138 100)" />
        <rect x="96" y="106" width="27" height="25" rx="7" transform="rotate(8 109 118)" />
        <rect x="122" y="126" width="25" height="21" rx="7" transform="rotate(-24 134 136)" />
      </g>
      {DUMPLINGS.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="22" fill="#d9c391" />
          <circle cx={x - 1} cy={y - 1} r="19.5" fill="#fbf3dc" />
          <Grains n={6} r={13} x={x} y={y} w={2.6} c="#e3d0a2" />
        </g>
      ))}
      <Leaf x={116} y={96} a={40} k={0.9} />
    </>
  ),
  "3veg": (
    <>
      <path
        d="M100 30A70 70 0 0 1 100 170C116 146 84 124 100 100C116 76 84 54 100 30Z"
        fill="#dd8420"
      />
      <path
        d="M100 30A70 70 0 0 0 100 170C116 146 84 124 100 100C116 76 84 54 100 30Z"
        fill="#fffdf6"
      />
      <Grains n={44} r={28} x={63} y={82} w={4.4} c="#e7dfc8" dash={7} />
      <Grains n={26} r={24} x={64} y={126} w={4.4} c="#e7dfc8" dash={7} />
      <Grains n={9} r={27} x={133} y={78} w={15} c="#f7d98f" />
      <Grains n={8} r={25} x={132} y={126} w={15} c="#f7d98f" />
      <Grains n={15} r={42} x={128} y={100} w={3.4} c="#4a2413" />
      <Leaf x={106} y={98} a={24} />
      <Leaf x={122} y={106} a={76} k={0.8} c="#6a9632" />
    </>
  ),
  "4soup": (
    <>
      <path
        d="M54 108c8-34 44-46 68-28c20 16 10 46-14 46c-20 0-26-24-8-30"
        stroke="#fff6e4"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <Grains n={13} r={34} x={112} y={106} w={7.5} c="#4d7a26" dash={7} />
    </>
  ),
  "4main": (
    <>
      <path
        d="M46 128L118 162M42 118L124 154M58 136L134 150M44 108L112 148"
        stroke="#4d7a26"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M40 92C44 66 82 42 128 46C154 48 166 62 158 78C146 100 96 112 66 116C46 118 38 106 40 92Z"
        fill="#d9b36a"
      />
      <path
        d="M43 90C48 67 84 45 127 49C151 51 161 63 154 75C143 95 95 107 66 111C48 113 41 103 43 90Z"
        fill="#fff8e6"
      />
      <path
        d="M72 66c10 8 12 22 6 36M96 56c12 10 14 26 8 42M122 53c10 9 11 21 5 33"
        stroke="#e4cf9f"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <Grains n={14} r={30} x={98} y={78} w={3.6} c="#5f8c2c" dash={3} />
      <circle cx="148" cy="104" r="16" fill="#f1cf62" />
      <circle cx="139" cy="128" r="16" fill="#f7dc80" />
      <circle cx="113" cy="124" r="15" fill="#f1cf62" />
      <Lemon x={62} y={92} r={15} />
    </>
  ),
  "4veg": (
    <>
      {FRITTERS.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="28" fill="#a86d1d" />
          <circle cx={x - 1} cy={y - 1} r="25" fill="#dba63f" />
          <Grains n={13} r={19} x={x} y={y} w={4.6} c="#5f8c2c" dash={8} />
        </g>
      ))}
      <circle cx="100" cy="99" r="23" fill="#fff" stroke="#dbe6ea" strokeWidth="2.5" />
      <path
        d="M100 99c5-5 13 1 9 9c-6 9-22 5-22-9"
        stroke="#cbdbe1"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <Lemon x={148} y={106} r={18} />
    </>
  ),
};

const SOUP = ["#e48d20", "#d2391f", "#8db13a", "#ece0ab", "#ea7a1f"];

/** The empty enamel plate, or the bowl when it holds soup. */
export function Enamel({ soup }: { soup?: string }) {
  return (
    <>
      <circle cx="100" cy="100" r="98" fill="var(--sec-rim)" />
      <circle cx="100" cy="100" r="93" fill="#fff" />
      <circle cx="100" cy="100" r="76" fill="#dfeaf0" />
      <circle cx="101.5" cy="102" r="74" fill={soup ?? "#f6fafc"} />
    </>
  );
}

export function Plate({ day, kind, marked }: { day: number; kind: Kind; marked?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className={s.plateArt} aria-hidden="true" data-marked={marked}>
      <Enamel />
      {kind === "soup" && <circle cx="101.5" cy="102" r="74" fill={SOUP[day]} className={s.food} />}
      <g className={s.food}>
        <g className={s.turn}>{FOOD[`${day}${kind}`]}</g>
      </g>
    </svg>
  );
}
