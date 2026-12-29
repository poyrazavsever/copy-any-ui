import type { ReactNode } from "react";
import { BREADS, type BreadId } from "./bread";

/* The light comes from the upper left: every form is its shade colour, with the lit colour moved up and left inside it. */

const CRUST = "#d98a35";
const SHADE = "#b4621f";
const CRUMB = "#fbe3ac";
const SEED = "#fff0c9";

function Form({
  id,
  d,
  lit = CRUST,
  shade = SHADE,
  children,
}: {
  id: string;
  d: string;
  lit?: string;
  shade?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <clipPath id={`oddney-${id}`}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={shade} />
      <g clipPath={`url(#oddney-${id})`}>
        <path d={d} fill={lit} transform="translate(-9 -9)" />
        {children}
      </g>
    </>
  );
}

const cut = { fill: "none", stroke: CRUMB, strokeLinecap: "round" } as const;

const BATON = "M31 4C51 4 58 42 58 92C58 142 51 180 31 180C11 180 4 142 4 92C4 42 11 4 31 4Z";
const TWIST =
  "M40 90C56 78 62 68 72 54C84 40 92 14 112 14C134 14 138 46 128 68C116 92 96 101 72 101";
const TWIST_LEFT =
  "M72 101C48 101 28 92 16 68C6 46 10 14 32 14C52 14 60 40 72 54C82 68 88 78 104 90";

function Lump({
  x,
  y,
  rx,
  ry,
  turn,
}: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  turn: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <ellipse rx={rx} ry={ry} fill={SHADE} />
      <ellipse cx={-rx * 0.13} cy={-ry * 0.09} rx={rx * 0.84} ry={ry * 0.88} fill={CRUST} />
    </g>
  );
}

const seeds = (at: number[][], fill = SEED) =>
  at.map(([x, y, turn]) => (
    <ellipse
      key={`${x}-${y}`}
      rx="5"
      ry="2.6"
      fill={fill}
      transform={`translate(${x} ${y}) rotate(${turn})`}
    />
  ));

const ART: Record<BreadId, ReactNode> = {
  country: (
    <Form
      id="country"
      d="M5 88C5 38 50 5 105 5C160 5 205 38 205 88C205 116 190 130 164 130H46C20 130 5 116 5 88Z"
    >
      <path
        {...cut}
        strokeWidth="10"
        d="M62 36C52 52 48 70 50 92M105 26V88M148 36C158 52 162 70 160 92"
      />
    </Form>
  ),
  tin: (
    <Form
      id="tin"
      d="M22 120L17 62C2 54 3 14 40 8C64 3 116 3 140 8C177 14 178 54 163 62L158 120Q157 126 151 126H29Q23 126 22 120Z"
    >
      <path fill="none" stroke={SHADE} strokeWidth="5" d="M14 64H166" />
      <path {...cut} strokeWidth="10" d="M46 32C72 25 108 25 134 32" />
    </Form>
  ),
  baton: (
    <Form id="baton" d={BATON}>
      <path {...cut} strokeWidth="8" d="M21 46L41 30M19 78L43 60M19 110L43 92M20 141L42 124" />
    </Form>
  ),
  focaccia: (
    <>
      <path d="M3 56H199V80Q199 92 187 92H15Q3 92 3 80Z" fill={SHADE} />
      <path
        d="M32 8H170Q179 8 182 16L198 52Q202 64 190 64H12Q0 64 4 52L20 16Q23 8 32 8Z"
        fill="#eeb04c"
      />
      <g fill={CRUST}>
        <ellipse cx="50" cy="24" rx="11" ry="5" />
        <ellipse cx="94" cy="22" rx="11" ry="5" />
        <ellipse cx="140" cy="24" rx="11" ry="5" />
        <ellipse cx="36" cy="46" rx="13" ry="6" />
        <ellipse cx="82" cy="46" rx="13" ry="6" />
        <ellipse cx="126" cy="48" rx="13" ry="6" />
        <ellipse cx="168" cy="44" rx="13" ry="6" />
      </g>
      <path
        d="M66 36L78 31M108 34L120 38M150 38L158 32M56 54L66 57M102 56L110 50"
        fill="none"
        stroke="#4f6b2c"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
  rye: (
    <Form
      id="rye"
      d="M8 34Q8 12 34 8Q95 0 156 8Q182 12 182 34V94Q182 106 170 106H20Q8 106 8 94Z"
      lit="#7d4423"
      shade="#552b15"
    >
      {seeds(
        [
          [34, 28, 20],
          [56, 20, -30],
          [74, 32, 10],
          [96, 19, 40],
          [114, 33, -20],
          [134, 21, 15],
          [154, 32, -40],
          [46, 44, -10],
          [92, 46, 30],
          [136, 46, -15],
        ],
        "#e9c489",
      )}
    </Form>
  ),
  plait: (
    <>
      <Lump x={24} y={74} rx={20} ry={25} turn={42} />
      <Lump x={190} y={74} rx={20} ry={25} turn={42} />
      <Lump x={54} y={60} rx={26} ry={39} turn={34} />
      <Lump x={162} y={60} rx={26} ry={39} turn={34} />
      <Lump x={90} y={53} rx={27} ry={46} turn={30} />
      <Lump x={128} y={53} rx={27} ry={46} turn={30} />
      {seeds([
        [48, 48, 20],
        [58, 62, -30],
        [84, 36, 10],
        [80, 58, 40],
        [122, 34, -20],
        [118, 58, 15],
        [158, 44, -40],
        [152, 62, 10],
        [186, 66, 30],
        [20, 70, 0],
      ])}
    </>
  ),
  roll: (
    <Form
      id="roll"
      d="M4 46C4 20 26 5 52 5C78 5 100 20 100 46C100 62 92 70 76 70H28C12 70 4 62 4 46Z"
    >
      {seeds([
        [30, 25, -30],
        [46, 16, 10],
        [62, 25, 35],
        [78, 27, -15],
        [40, 36, 15],
        [60, 41, -25],
        [22, 41, 40],
      ])}
    </Form>
  ),
  croissant: (
    <>
      <Lump x={20} y={74} rx={13} ry={20} turn={38} />
      <Lump x={136} y={74} rx={13} ry={20} turn={-38} />
      <Lump x={41} y={55} rx={20} ry={32} turn={24} />
      <Lump x={115} y={55} rx={20} ry={32} turn={-24} />
      <Lump x={78} y={43} rx={28} ry={39} turn={0} />
    </>
  ),
  bun: (
    <Form
      id="bun"
      d="M56 3C86 3 108 25 108 54C108 74 100 90 86 99Q82 102 76 102H36Q30 102 26 99C12 90 4 74 4 54C4 25 26 3 56 3Z"
    >
      <path
        fill="none"
        stroke="#80401a"
        strokeWidth="6"
        strokeLinecap="round"
        d="M50 54A8 8 0 0 1 66 54A15 15 0 0 1 36 54A22 22 0 0 1 80 54A29 29 0 0 1 22 54A36 36 0 0 1 94 54"
      />
      <g fill={SEED}>
        <circle cx="42" cy="28" r="3.6" />
        <circle cx="68" cy="24" r="3.6" />
        <circle cx="28" cy="46" r="3.6" />
        <circle cx="86" cy="42" r="3.6" />
        <circle cx="52" cy="40" r="3.6" />
        <circle cx="72" cy="66" r="3.6" />
        <circle cx="34" cy="72" r="3.6" />
      </g>
    </Form>
  ),
  pretzel: (
    <g fill="none" strokeLinecap="round">
      <path d={TWIST} stroke="#8a4417" strokeWidth="24" />
      <path d={TWIST} stroke="#b9651f" strokeWidth="16" transform="translate(-2 -2)" />
      <path d={TWIST_LEFT} stroke="#8a4417" strokeWidth="24" />
      <path d={TWIST_LEFT} stroke="#b9651f" strokeWidth="16" transform="translate(-2 -2)" />
      <path d="M58 101H88" stroke={CRUMB} strokeWidth="7" />
      <path
        d="M20 34h.1M26 62h.1M36 14h.1M56 32h.1M108 14h.1M126 30h.1M122 60h.1M90 34h.1M86 72h.1"
        stroke="#fff"
        strokeWidth="6"
      />
    </g>
  ),
  scone: (
    <Form
      id="scone"
      d="M12 74Q7 60 13 46Q5 36 12 20Q17 5 48 5Q79 5 84 20Q91 36 83 46Q89 60 84 74Q82 82 74 82H22Q14 82 12 74Z"
      lit="#eeb765"
      shade="#c98533"
    >
      <path {...cut} strokeWidth="7" d="M4 47Q26 41 48 47T92 46" />
      <g fill="#5a2a1c">
        <circle cx="32" cy="24" r="4.5" />
        <circle cx="56" cy="30" r="4.5" />
        <circle cx="38" cy="64" r="4.5" />
        <circle cx="64" cy="61" r="4.5" />
      </g>
    </Form>
  ),
  doughnut: (
    <Form
      id="doughnut"
      d="M4 40C4 15 28 4 56 4C84 4 108 15 108 40C108 66 86 78 56 78C26 78 4 66 4 40Z"
    >
      <path fill="none" stroke={CRUMB} strokeWidth="11" d="M0 42Q56 54 112 42" />
      <path d="M82 14a9 9 0 0 1 9 9q0 7-7 14-11-4-11-14a9 9 0 0 1 9-9Z" fill="#c8270f" />
      <g fill={SEED}>
        <circle cx="26" cy="24" r="2.8" />
        <circle cx="42" cy="15" r="2.8" />
        <circle cx="54" cy="26" r="2.8" />
        <circle cx="38" cy="32" r="2.8" />
        <circle cx="62" cy="14" r="2.8" />
        <circle cx="34" cy="62" r="2.8" />
        <circle cx="58" cy="66" r="2.8" />
      </g>
    </Form>
  ),
};

/** All drawings once, for the whole page. */
export function Drawings() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      {Object.entries(ART).map(([id, art]) => (
        <symbol
          key={id}
          id={`bread-${id}`}
          viewBox={`0 0 ${BREADS[id as BreadId].w} ${BREADS[id as BreadId].h}`}
        >
          {art}
        </symbol>
      ))}
    </svg>
  );
}

export function BreadArt({ id, className }: { id: BreadId; className?: string }) {
  const { w, h } = BREADS[id];
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <use href={`#bread-${id}`} />
    </svg>
  );
}

/** Batons cannot stand by themselves: two more behind, and a red pot in front. */
export function PotBack({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 130 184" aria-hidden="true">
      <use
        href="#bread-baton"
        width="62"
        height="184"
        transform="translate(-1 22) rotate(-7 31 184)"
      />
      <use
        href="#bread-baton"
        width="62"
        height="184"
        transform="translate(69 26) rotate(7 31 184)"
      />
    </svg>
  );
}

export function PotFront({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 130 184" aria-hidden="true">
      <path d="M8 104H122L114 176Q113 184 105 184H25Q17 184 16 176Z" fill="#c8270f" />
      <path d="M96 104H122L114 176Q113 184 105 184H88Z" fill="#9e1c09" />
    </svg>
  );
}

const TEETH = Array.from({ length: 10 }, (_, i) => `L${i * 30 + 15} 0L${i * 30 + 30} 13`).join("");

export function BagBack({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 60" aria-hidden="true">
      <path d={`M0 13${TEETH}V60H0Z`} fill="#8c1807" />
    </svg>
  );
}

export function BagFront({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 300" aria-hidden="true">
      <path d={`M0 13${TEETH}V300H0Z`} fill="#c8270f" />
      <path d="M255 13L270 0L285 13L300 0V300H255Z" fill="#a81e0a" />
      <path d="M255 300L278 262L300 300Z" fill="#8c1807" />
    </svg>
  );
}
