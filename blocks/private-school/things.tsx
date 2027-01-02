import type { ReactNode } from "react";
import type { ThingId } from "./data";

/* Everything on the desk, seen from above. The light comes from the top left.
   `outline` is the silhouette, used for the shadow. Ten drawing units are one desk unit. */
type Thing = { w: number; h: number; outline: ReactNode; art: ReactNode };

const GREEN = "#0f4a3a";
const SKY = "#93d3f5";
const WHITE = "#ffffff";
const RED = "#d8341c";
const YELLOW = "#ffcb45";

const BAG = "M24 150C24 74 84 36 180 36s156 38 156 114v222q0 56-56 56H80q-56 0-56-56Z";
const APPLE = "M75 36C50 14 6 30 6 84c0 46 34 74 69 66 35 8 69-20 69-66 0-54-44-70-69-48Z";

const PENCILS = [
  { x: 0, main: SKY, light: "#c3e8fb", dark: "#58a8d2" },
  { x: 62, main: "#f4f8f7", light: WHITE, dark: "#c5d6d2" },
  { x: 124, main: "#1c6a54", light: "#3f8d76", dark: GREEN },
];

const TICKS = Array.from({ length: 27 }, (_, n) => n);
const KEYS = Array.from({ length: 16 }, (_, n) => n);

export const THINGS: Record<ThingId, Thing> = {
  bag: {
    w: 360,
    h: 434,
    outline: (
      <>
        <path
          d="M146 60V34q0-26 34-26t34 26v26"
          fill="none"
          stroke="currentColor"
          strokeWidth="16"
        />
        <rect x="4" y="250" width="352" height="136" rx="20" />
        <path d={BAG} />
      </>
    ),
    art: (
      <>
        <path d="M146 60V34q0-26 34-26t34 26v26" fill="none" stroke={GREEN} strokeWidth="16" />
        <rect x="4" y="250" width="60" height="136" rx="20" fill="#58a8d2" />
        <rect x="296" y="250" width="60" height="136" rx="20" fill="#3f8fbb" />
        <path d={BAG} fill={SKY} />
        <path
          d="M286 58c33 19 50 50 50 92v222q0 56-56 56h-34q56 0 56-56V150c0-40-4-70-16-92Z"
          fill="#62b1da"
        />
        <path
          d="M56 214v-58c0-56 44-88 124-88s124 32 124 88v58"
          fill="none"
          stroke={GREEN}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect x="296" y="206" width="16" height="44" rx="8" fill={RED} />
        <rect x="130" y="118" width="100" height="66" rx="8" fill={WHITE} />
        <path d="M148 142h64M148 162h40" stroke={GREEN} strokeWidth="8" strokeLinecap="round" />
        <rect x="56" y="240" width="248" height="158" rx="34" fill="#62b1da" />
        <rect x="56" y="240" width="240" height="150" rx="32" fill="#b4e1f9" />
        <path d="M86 276h180" stroke={GREEN} strokeWidth="7" strokeLinecap="round" />
        <rect x="96" y="272" width="15" height="40" rx="7.5" fill={RED} />
      </>
    ),
  },
  bottle: {
    w: 110,
    h: 356,
    outline: (
      <>
        <rect x="31" y="2" width="48" height="70" rx="11" />
        <rect x="8" y="66" width="94" height="288" rx="28" />
      </>
    ),
    art: (
      <>
        <rect x="37" y="40" width="36" height="40" fill="#09362a" />
        <rect x="31" y="2" width="48" height="52" rx="11" fill={WHITE} />
        <path d="M62 2h6q11 0 11 11v30q0 11-11 11h-6Z" fill="#c5d6d2" />
        <rect x="8" y="66" width="94" height="288" rx="28" fill="#1c6a54" />
        <path d="M74 66q28 0 28 28v232q0 28-28 28H62q22 0 22-28V94q0-28-22-28Z" fill={GREEN} />
        <rect x="24" y="96" width="11" height="150" rx="5.5" fill="#5aa78f" />
        <path d="M8 268h94v34H8Z" fill={YELLOW} />
        <path d="M84 268h18v34H84Z" fill="#e0a51f" />
      </>
    ),
  },
  book: {
    w: 262,
    h: 334,
    outline: <rect width="262" height="334" rx="9" />,
    art: (
      <>
        <rect x="8" y="10" width="254" height="324" rx="7" fill="#d9e5e1" />
        <rect x="8" y="10" width="248" height="318" rx="5" fill={WHITE} />
        <rect width="250" height="320" rx="9" fill={GREEN} />
        <path d="M9 0h17v320H9q-9 0-9-9V9q0-9 9-9Z" fill="#09362a" />
        <circle cx="198" cy="62" r="26" fill={YELLOW} />
        <path d="M134 84v114H64Z" fill={WHITE} />
        <path d="M146 112v86h58Z" fill="#c3e8fb" />
        <path d="M26 226h224v85q0 9-9 9H26Z" fill={SKY} />
        <path d="M58 208h160l-26 44H84Z" fill={RED} />
        <path d="M58 208h160l-9 15H67Z" fill="#f0674f" />
      </>
    ),
  },
  pencils: {
    w: 170,
    h: 320,
    outline: PENCILS.map((p) => (
      <path key={p.x} d={`M${p.x} 78 ${p.x + 23} 4 ${p.x + 46} 78V316H${p.x}Z`} />
    )),
    art: PENCILS.map((p) => (
      <g key={p.x} transform={`translate(${p.x})`}>
        <path d="M0 78 23 4l23 74Z" fill="#f2c48d" />
        <path d="M30 78 23 4l23 74Z" fill="#dba165" />
        <path d="M15.5 28 23 4l7.5 24Z" fill={p.main === "#f4f8f7" ? RED : p.dark} />
        <path d="M0 78h46v238H0Z" fill={p.main} />
        <path d="M0 78h13v238H0Z" fill={p.light} />
        <path d="M33 78h13v238H33Z" fill={p.dark} />
      </g>
    )),
  },
  goggles: {
    w: 340,
    h: 156,
    outline: (
      <>
        <ellipse
          cx="170"
          cy="66"
          rx="152"
          ry="56"
          fill="none"
          stroke="currentColor"
          strokeWidth="15"
        />
        <rect x="18" y="58" width="138" height="94" rx="44" />
        <rect x="184" y="58" width="138" height="94" rx="44" />
      </>
    ),
    art: (
      <>
        <ellipse cx="170" cy="66" rx="152" ry="56" fill="none" stroke={WHITE} strokeWidth="15" />
        <path d="M146 104q24-16 48 0" fill="none" stroke={GREEN} strokeWidth="14" />
        {[18, 184].map((x) => (
          <g key={x} transform={`translate(${x} 58)`}>
            <rect width="138" height="94" rx="44" fill={GREEN} />
            <rect x="13" y="12" width="112" height="70" rx="33" fill={SKY} />
            <path d="M45 12h22L37 80q-16-3-22-20Z" fill="#d5effc" />
          </g>
        ))}
      </>
    ),
  },
  apple: {
    w: 150,
    h: 156,
    outline: <path d={APPLE} />,
    art: (
      <>
        <path d={APPLE} fill="#86c64f" />
        <path
          d="M106 27c23 8 38 28 38 57 0 46-34 74-69 66 30-6 47-30 47-66 0-24-6-43-16-57Z"
          fill="#5fa22f"
        />
        <path d="M48 42q27 18 54 0-10 24-27 24T48 42Z" fill="#4b8a22" />
        <path
          d="M75 54C73 36 77 20 88 8"
          fill="none"
          stroke="#5b3a21"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <ellipse cx="34" cy="76" rx="9" ry="17" fill="#c6ea9f" transform="rotate(18 34 76)" />
      </>
    ),
  },
  exercise: {
    w: 262,
    h: 334,
    outline: <rect width="262" height="334" rx="9" />,
    art: (
      <>
        <rect x="8" y="10" width="254" height="324" rx="7" fill="#b8ccc6" />
        <rect width="254" height="326" rx="9" fill={WHITE} />
        <path d="M9 0h31v326H9q-9 0-9-9V9q0-9 9-9Z" fill={GREEN} />
        <rect x="74" y="52" width="146" height="98" rx="5" fill={SKY} />
        <path d="M94 84h106M94 112h66" stroke={GREEN} strokeWidth="9" strokeLinecap="round" />
      </>
    ),
  },
  ruler: {
    w: 74,
    h: 480,
    outline: <rect width="74" height="480" rx="6" />,
    art: (
      <>
        <rect width="74" height="480" rx="6" fill={YELLOW} />
        <path d="M62 0h6q6 0 6 6v468q0 6-6 6h-6Z" fill="#e0a51f" />
        {TICKS.map((n) => (
          <rect key={n} x="0" y={28 + n * 16} width={n % 5 ? 14 : 30} height="4" fill={GREEN} />
        ))}
      </>
    ),
  },
  key: {
    w: 170,
    h: 300,
    outline: (
      <>
        <ellipse
          cx="85"
          cy="88"
          rx="68"
          ry="80"
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
        />
        <circle cx="85" cy="186" r="26" fill="none" stroke="currentColor" strokeWidth="18" />
        <path d="M76 214h18v82H76ZM94 244h20v14H94ZM94 268h26v16H94Z" />
      </>
    ),
    art: (
      <>
        <ellipse cx="85" cy="88" rx="68" ry="80" fill="none" stroke={SKY} strokeWidth="11" />
        <circle cx="85" cy="186" r="26" fill="none" stroke="#eef4f2" strokeWidth="18" />
        <path d="M76 214h18v82H76ZM94 244h20v14H94ZM94 268h26v16H94Z" fill="#eef4f2" />
        <path d="M88 220h6v76h-6Z" fill="#b8ccc6" />
      </>
    ),
  },
  calculator: {
    w: 196,
    h: 288,
    outline: <rect width="196" height="288" rx="20" />,
    art: (
      <>
        <rect width="196" height="288" rx="20" fill="#09362a" />
        <rect width="188" height="280" rx="18" fill="#1c6a54" />
        <rect x="18" y="20" width="152" height="62" rx="7" fill="#d5effc" />
        <path d="M122 40h30M122 62h30" stroke={GREEN} strokeWidth="7" strokeLinecap="round" />
        {KEYS.map((n) => (
          <rect
            key={n}
            x={18 + (n % 4) * 40}
            y={102 + Math.floor(n / 4) * 41}
            width="32"
            height="31"
            rx="7"
            fill={n === 15 ? YELLOW : n % 4 === 3 ? SKY : WHITE}
          />
        ))}
      </>
    ),
  },
  headphones: {
    w: 320,
    h: 300,
    outline: (
      <>
        <path
          d="M46 200v-50C46 68 96 22 160 22s114 46 114 128v50"
          fill="none"
          stroke="currentColor"
          strokeWidth="30"
        />
        <rect x="6" y="156" width="88" height="138" rx="36" />
        <rect x="226" y="156" width="88" height="138" rx="36" />
      </>
    ),
    art: (
      <>
        <path
          d="M46 200v-50C46 68 96 22 160 22s114 46 114 128v50"
          fill="none"
          stroke={GREEN}
          strokeWidth="30"
        />
        <path
          d="M40 160C40 74 92 16 160 16"
          fill="none"
          stroke="#5aa78f"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="58" y="168" width="38" height="114" rx="18" fill="#09362a" />
        <rect x="224" y="168" width="38" height="114" rx="18" fill="#09362a" />
        <rect x="6" y="156" width="70" height="138" rx="34" fill={WHITE} />
        <rect x="244" y="156" width="70" height="138" rx="34" fill={WHITE} />
        <path
          d="M280 156q34 0 34 34v70q0 34-34 34-6 0-10-1 24-5 24-33v-70q0-28-24-33 4-1 10-1Z"
          fill="#c5d6d2"
        />
      </>
    ),
  },
};

export function ThingArt({ id, className }: { id: ThingId; className?: string }) {
  const thing = THINGS[id];
  return (
    <svg className={className} viewBox={`0 0 ${thing.w} ${thing.h}`} aria-hidden="true">
      {thing.art}
    </svg>
  );
}

export function ThingShadow({ id, className }: { id: ThingId; className?: string }) {
  const thing = THINGS[id];
  return (
    <svg
      className={className}
      viewBox={`0 0 ${thing.w} ${thing.h}`}
      fill="currentColor"
      aria-hidden="true"
    >
      {thing.outline}
    </svg>
  );
}
