import type { ReactNode } from "react";

/*
 * Twelve pieces drawn to one scale: 2.6 units are about a centimetre. x = 0 is the hook,
 * y = 12 the middle of the rail. Light comes from the left, every line is 2.5 thick.
 */
const INK = "#0e3b3f";
const DEEP = "#17565a";
const TEAL = "#2b8581";
const SEA = "#86c9bd";
const MINT = "#cdeae1";
const WHITE = "#ffffff";

/** A flat shape with a shaded right edge: the lit copy is pushed left inside its own outline. */
function Cloth({
  id,
  d,
  fill,
  shade,
  depth = 11,
  children,
}: {
  id: string;
  d: string;
  fill: string;
  shade: string;
  depth?: number;
  children?: ReactNode;
}) {
  return (
    <>
      <clipPath id={`dc-${id}`}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#dc-${id})`}>
        <path d={d} fill={shade} stroke="none" />
        <path d={d} fill={fill} stroke="none" transform={`translate(${-depth} 0)`} />
        {children}
      </g>
      <path d={d} fill="none" />
    </>
  );
}

const Hook = () => <path d="M0 46V34C0 26 11 24 11 12A11 11 0 0 0-11 12" fill="none" />;

function Shoulders({ reach = 56 }: { reach?: number }) {
  return (
    <>
      <Hook />
      <path d={`M${-reach} 72 0 46 ${reach} 72`} fill="none" />
    </>
  );
}

/** A straight bar with two clips, for things that hang from the waist. */
function Clips({ reach }: { reach: number }) {
  return (
    <>
      <Hook />
      <path d={`M${-reach - 8} 60H${reach + 8}M0 46V60`} fill="none" />
      <path d={`M${-reach} 55h12v24h-12zM${reach - 12} 55h12v24h-12z`} fill={INK} />
    </>
  );
}

type Drawing = {
  /** Width of the slot on the rail. */
  width: number;
  /** Where the pink ticket is pinned. */
  pin: [number, number];
  /** How fast it swings, in radians a second: heavy things are slow. */
  pace: number;
  art: ReactNode;
};

const SHIRT =
  "M-22 50C-36 57-50 60-60 68-68 74-71 86-73 98L-90 214-66 219-50 124-52 246Q0 257 52 246L50 124 66 219 90 214 73 98C71 86 68 74 60 68 50 60 36 57 22 50L0 66Z";
const SUIT =
  "M-20 50C-38 57-52 60-62 68-71 75-74 86-76 98L-92 222-66 227-52 128-56 240Q-28 250 2 244L56 240 52 128 66 227 92 222 76 98C74 86 71 75 62 68 52 60 38 57 20 50L0 148Z";
const DRESS =
  "M-36 56-22 51Q-18 92 0 92T22 51L36 56Q34 92 46 116L35 164 78 304Q0 322-78 304L-35 164-46 116Q-34 92-36 56Z";
const TROUSERS = "M-39 74H39L48 332H8L0 148-8 332H-48Z";
const COAT =
  "M-24 50C-44 56-58 60-68 69-78 77-81 90-83 104L-101 232-70 238-58 134-72 330Q0 342 72 330L58 134 70 238 101 232 83 104C81 90 78 77 68 69 58 60 44 56 24 50L0 92Z";
const JUMPER =
  "M-24 52C-42 56-56 62-66 72-76 82-79 94-82 106L-98 206-68 212-52 132-54 226Q0 234 54 226L52 132 68 212 98 206 82 106C79 94 76 82 66 72 56 62 42 56 24 52Q0 74-24 52Z";
const TIE = "M-10 58H10L18 224 0 244-18 224Z";
const SKIRT = "M-38 74H38L76 250Q0 264-76 250Z";
const WAISTCOAT =
  "M-38 57-21 50 0 134 21 50 38 57Q34 104 54 128L57 206 28 230 0 210-28 230-57 206-54 128Q-34 104-38 57Z";
const EVENING =
  "M-30 56-22 53-14 92Q0 106 14 92L22 53 30 56Q30 96 42 114L31 164 46 214Q50 290 86 364 0 386-86 364-50 290-46 214L-31 164-42 114Q-30 96-30 56Z";
const CURTAIN = "M-70 74H70L80 366Q66 376 53 366T27 366 0 366-27 366-53 366-80 366Z";

/** Puffed along the edge wherever a line of stitching pulls it in. */
const DUVET =
  "M-92 78Q-92 64-78 64-46 57-39 66 0 56 39 66 46 57 78 64 92 64 92 78 102 100 93 122 102 146 93 168 102 192 93 214 102 238 93 260 98 288 80 288 58 298 39 289 0 300-39 289-58 298-80 288-98 288-93 260-102 238-93 214-102 192-93 168-102 146-93 122-102 100-92 78Z";

export const DRAWINGS: Record<string, Drawing> = {
  shirt: {
    width: 184,
    pin: [24, 142],
    pace: 7,
    art: (
      <>
        <path d="M-22 50Q0 40 22 50L0 74Z" fill={SEA} />
        <Shoulders />
        <Cloth id="shirt" d={SHIRT} fill={WHITE} shade={MINT}>
          <path d="M-90 201-63 206M90 201 63 206" />
          <path d="M-6 66V256" />
        </Cloth>
        <path d="M-20 45-31 58-17 84 0 66ZM20 45 31 58 17 84 0 66Z" fill={WHITE} />
        <g fill={INK} stroke="none">
          <circle cx="2" cy="100" r="2.6" />
          <circle cx="2" cy="136" r="2.6" />
          <circle cx="2" cy="172" r="2.6" />
          <circle cx="2" cy="208" r="2.6" />
        </g>
      </>
    ),
  },
  suit: {
    width: 188,
    pin: [28, 178],
    pace: 5.6,
    art: (
      <>
        <path d="M-40 230H34V286H-40Z" fill={DEEP} />
        <path d="M-3 240V286" stroke={SEA} />
        <path d="M-20 50Q0 40 20 50L0 148Z" fill={SEA} />
        <Shoulders />
        <Cloth id="suit" d={SUIT} fill={DEEP} shade={INK}>
          <g stroke={SEA}>
            <path d="M0 148Q6 200 2 246" />
            <path d="M-46 196H-18M20 196H46M20 120H38" />
          </g>
        </Cloth>
        <path
          d="M-20 50-34 62-42 98-30 100-34 110 0 156ZM20 50 34 62 42 98 30 100 34 110 0 156Z"
          fill={DEEP}
          stroke={SEA}
        />
        <circle cx="-8" cy="172" r="3.4" fill={SEA} stroke="none" />
      </>
    ),
  },
  dress: {
    width: 164,
    pin: [22, 214],
    pace: 6.4,
    art: (
      <>
        <path d="M-22 51Q0 60 22 51 18 92 0 92T-22 51Z" fill={TEAL} />
        <Shoulders reach={38} />
        <Cloth id="dress" d={DRESS} fill={SEA} shade={TEAL} depth={9}>
          <path d="M-60 164H60" />
          <path d="M-16 166-34 320M16 166 34 320" />
        </Cloth>
      </>
    ),
  },
  trousers: {
    width: 116,
    pin: [18, 126],
    pace: 6.6,
    art: (
      <>
        <Cloth id="trousers" d={TROUSERS} fill={MINT} shade={SEA} depth={8}>
          <path d="M-60 90H60" />
          <path d="M-24 104-29 332M24 104 29 332" stroke={TEAL} />
          <path d="M0 90V150" />
        </Cloth>
        <Clips reach={30} />
      </>
    ),
  },
  coat: {
    width: 208,
    pin: [34, 236],
    pace: 4.8,
    art: (
      <>
        <path d="M-24 50Q0 38 24 50L0 100Z" fill={INK} />
        <Shoulders />
        <Cloth id="coat" d={COAT} fill={TEAL} shade={DEEP} depth={13}>
          <path d="M-14 120V342" />
          <path d="M-54 222-30 216M54 222 30 216" />
        </Cloth>
        <path
          d="M-24 48-44 62-50 104-32 104-14 128 0 92ZM24 48 44 62 50 104 32 104 -14 128 0 92Z"
          fill={TEAL}
        />
        <g fill={INK} stroke="none">
          <circle cx="-2" cy="150" r="4.6" />
          <circle cx="24" cy="150" r="4.6" />
          <circle cx="-2" cy="190" r="4.6" />
          <circle cx="24" cy="190" r="4.6" />
        </g>
      </>
    ),
  },
  jumper: {
    width: 202,
    pin: [26, 178],
    pace: 5.8,
    art: (
      <>
        <path d="M-24 52Q0 42 24 52 0 74-24 52Z" fill={DEEP} />
        <Shoulders />
        <Cloth id="jumper" d={JUMPER} fill={WHITE} shade={MINT}>
          <g fill={SEA} stroke="none">
            <path d="M-52 112H52V126H-52ZM-52 140H52V154H-52Z" />
            <path d="M-102 122-50 130V144L-104 136ZM-104 150-56 158V172L-106 164Z" />
            <path d="M102 122 50 130V144L104 136ZM104 150 56 158V172L106 164Z" />
          </g>
          <path d="M-60 212Q0 220 60 212M-98 192-64 198M98 192 64 198" />
        </Cloth>
        <path d="M-24 52Q0 74 24 52L31 55Q0 88-31 55Z" fill={WHITE} />
      </>
    ),
  },
  tie: {
    width: 74,
    pin: [4, 118],
    pace: 8.4,
    art: (
      <>
        <path d="M-2 58H16L18 186 8 198-2 186Z" fill={INK} />
        <Cloth id="tie" d={TIE} fill={TEAL} shade={DEEP} depth={5}>
          <g stroke={MINT} strokeWidth="6">
            <path d="M-24 104 24 72M-24 138 24 106M-24 172 24 140M-24 206 24 174M-24 240 24 208" />
          </g>
        </Cloth>
        <Hook />
        <path d="M-24 58H24M0 46V58" />
      </>
    ),
  },
  skirt: {
    width: 160,
    pin: [22, 158],
    pace: 6.8,
    art: (
      <>
        <Cloth id="skirt" d={SKIRT} fill={DEEP} shade={INK} depth={8}>
          <g stroke={SEA}>
            <path d="M-60 90H60" />
            <path d="M-26 92-50 262M-13 92-25 264M0 92V264M13 92 25 264M26 92 50 262" />
          </g>
        </Cloth>
        <Clips reach={30} />
      </>
    ),
  },
  duvet: {
    width: 208,
    pin: [30, 200],
    pace: 4.4,
    art: (
      <>
        <Shoulders reach={70} />
        <Cloth id="duvet" d={DUVET} fill={WHITE} shade={MINT} depth={12}>
          <g stroke={SEA}>
            <path d="M-39 66Q-32 94-39 122-32 146-39 168-32 192-39 214-32 238-39 289M39 66Q46 94 39 122 46 146 39 168 46 192 39 214 46 238 39 289" />
            <path d="M-93 122Q-66 115-39 122 0 114 39 122 66 115 93 122M-93 168Q-66 161-39 168 0 160 39 168 66 161 93 168M-93 214Q-66 207-39 214 0 206 39 214 66 207 93 214" />
          </g>
          <path d="M-104 260Q-66 252-39 260 0 251 39 260 66 252 104 260" />
        </Cloth>
      </>
    ),
  },
  waistcoat: {
    width: 128,
    pin: [24, 152],
    pace: 7.2,
    art: (
      <>
        <path d="M-21 50Q0 42 21 50L0 134Z" fill={TEAL} />
        <Shoulders reach={38} />
        <Cloth id="waistcoat" d={WAISTCOAT} fill={SEA} shade={TEAL} depth={8}>
          <path d="M0 134V212" />
          <path d="M-42 178-20 174M42 178 20 174" />
        </Cloth>
        <g fill={INK} stroke="none">
          <circle cx="-7" cy="146" r="2.8" />
          <circle cx="-7" cy="166" r="2.8" />
          <circle cx="-7" cy="186" r="2.8" />
        </g>
      </>
    ),
  },
  evening: {
    width: 182,
    pin: [20, 236],
    pace: 5,
    art: (
      <>
        <Shoulders reach={32} />
        <Cloth id="evening" d={EVENING} fill={INK} shade={DEEP} depth={9}>
          <g stroke={SEA}>
            <path d="M-34 164H34" />
            <path d="M-12 166Q-18 280-40 380M12 166Q18 280 40 380" />
          </g>
        </Cloth>
      </>
    ),
  },
  curtain: {
    width: 172,
    pin: [30, 196],
    pace: 4.6,
    art: (
      <>
        <Cloth id="curtain" d={CURTAIN} fill={MINT} shade={SEA} depth={10}>
          <g fill={WHITE} stroke="none">
            <path d="M-58 74H-40L-46 380H-67ZM-12 74H8L9 380H-14ZM34 74H52L61 380H39Z" />
          </g>
          <path d="M-42 98-53 380M-14 98-18 380M14 98 18 380M42 98 53 380" />
          <path d="M-90 92H90" />
        </Cloth>
        <Clips reach={62} />
      </>
    ),
  },
};

export function Garment({ id, count }: { id: string; count: number }) {
  const { width, pin, art } = DRAWINGS[id];
  return (
    <svg
      viewBox={`${-width / 2} 0 ${width} 384`}
      fill="none"
      stroke={INK}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {art}
      {count > 0 && (
        <g transform={`translate(${pin[0]} ${pin[1]}) rotate(-5)`}>
          <g key={count} data-tag="">
            <path
              d="M-25 0H25V44H-25Z"
              fill="var(--page-accent)"
              stroke="var(--page-fg)"
              strokeWidth="2"
            />
            <path d="M-13 6H13" stroke="var(--page-fg)" strokeWidth="2.5" />
            <text x="0" y="33" textAnchor="middle" fill="var(--page-accent-fg)" stroke="none">
              {count}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
