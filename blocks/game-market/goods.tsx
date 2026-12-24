import type { ReactNode } from "react";

/* Twelve things on a 120 x 120 square: flat colour, one darker side, one highlight. The light comes from the left. */

export type Kind = "Potions" | "Herbs" | "Tools" | "Charms";
export type Good = {
  id: string;
  name: string;
  kind: Kind;
  price: number;
  /** The least the keeper will take. Nobody tells you. */
  floor: number;
  stock: number;
  note: string;
  glow: string;
  art: ReactNode;
};

const brass = "#dda23f";
const brassDark = "#a9702a";
const cream = "#fbf0d8";
const cork = "#c98f58";
const corkDark = "#9c6839";
const ink = "#3a2430";
const leaf = "#5e9160";
const leafDark = "#3e6b4c";

const flask = "M52 40V24h16v16c18 4 29 18 29 35a37 37 0 0 1-74 0c0-17 11-31 29-35z";
const bottle =
  "M51 42V22h18v20c8 4 13 9 13 19v36c0 7-4 11-11 11H49c-7 0-11-4-11-11V61c0-10 5-15 13-19z";
const jar = "M34 46h52c8 4 12 11 12 20v24c0 12-6 18-18 18H40c-12 0-18-6-18-18V66c0-9 4-16 12-20z";
const root =
  "M40 36c12-9 34-8 42 2 8 9 3 22-6 26l10 4-24 18 8 4-26 22 10-26-10-2 8-20c-14-3-22-19-12-28z";
const lantern = "M0-4c12 0 18 11 16 21C14 28 5 33 0 40c-5-7-14-12-16-23C-18 7-12-4 0-4z";
const heart =
  "M60 100C36 84 20 68 20 49c0-14 10-23 22-23 8 0 14 4 18 11 4-7 10-11 18-11 12 0 22 9 22 23 0 19-16 35-40 51z";
const feather = "M96 12c6 34-6 66-42 80l-14 2c-6-34 14-66 56-82z";
const dome = "M28 92V52a32 32 0 0 1 64 0v40z";
const star = "M60 36l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z";

function Lantern({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={lantern} fill="#ef7f3a" />
      <path d="M0-4c12 0 18 11 16 21C14 28 5 33 0 40 8 24 8 8 0-4z" fill="#c9562a" />
      <path
        d="M-4 2c-7 8-7 18-1 28"
        fill="none"
        stroke="#ffb96b"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <path d="M-7-3c2-4 12-4 14 0-4 3-10 3-14 0z" fill={leafDark} />
    </g>
  );
}

export const goods: Good[] = [
  {
    id: "sleep",
    name: "Bottled sleep",
    kind: "Potions",
    price: 34,
    floor: 27,
    stock: 2,
    note: "Eight hours, still warm. Shake it and you get dreams.",
    glow: "#a37be0",
    art: (
      <>
        <clipPath id="gm-c-sleep">
          <path d={flask} />
        </clipPath>
        <path d={flask} fill="#dfe9ea" />
        <g clipPath="url(#gm-c-sleep)">
          <path d="M16 66q22-9 44 0t44 0v52H16z" fill="#8a63c9" />
          <path d="M84 40c14 40-8 66-44 74h70V40z" fill={ink} opacity="0.2" />
        </g>
        <path d="M66 70a16 16 0 1 0 10 24 13 13 0 1 1-10-24z" fill={cream} />
        <path
          d="M33 72c1-9 6-15 13-19"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <rect x="48" y="26" width="24" height="7" rx="3.5" fill="#f3faf8" />
        <path d="M52 8h16l2 18H50z" fill={cork} />
        <path d="M62 8h6l2 18h-8z" fill={corkDark} />
      </>
    ),
  },
  {
    id: "wind",
    name: "Second wind",
    kind: "Potions",
    price: 28,
    floor: 22,
    stock: 3,
    note: "For the last hill. There is always one more hill.",
    glow: "#5cc9a4",
    art: (
      <>
        <clipPath id="gm-c-wind">
          <path d={bottle} />
        </clipPath>
        <path d={bottle} fill="#dfe9ea" />
        <g clipPath="url(#gm-c-wind)">
          <path d="M30 58q15-6 30 0t30 0v52H30z" fill="#3f9d84" />
          <path d="M70 20h20v90H62c10-16 12-60 8-90z" fill={ink} opacity="0.2" />
        </g>
        <path
          d="M47 78h18c8 0 8-11 0-11-4 0-6 3-5 6M47 86h25c7 0 7 10 0 10-3 0-5-2-5-5"
          fill="none"
          stroke={cream}
          strokeLinecap="round"
          strokeWidth="3.6"
        />
        <path
          d="M45 62v-2c0-4 2-7 5-9"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="4.5"
        />
        <rect x="47" y="24" width="26" height="7" rx="3.5" fill="#f3faf8" />
        <path d="M51 8h18l1 16H50z" fill={cork} />
        <path d="M62 8h7l1 16h-8z" fill={corkDark} />
      </>
    ),
  },
  {
    id: "feet",
    name: "Warm feet",
    kind: "Potions",
    price: 22,
    floor: 17,
    stock: 3,
    note: "Rub on toes. Do not ask what the red is.",
    glow: "#f0704a",
    art: (
      <>
        <clipPath id="gm-c-feet">
          <path d={jar} />
        </clipPath>
        <path d={jar} fill="#dfe9ea" />
        <g clipPath="url(#gm-c-feet)">
          <path d="M16 60q22-6 44 0t44 0v52H16z" fill="#d9503c" />
          <path d="M86 44c8 30-4 54-30 66h50V44z" fill={ink} opacity="0.2" />
        </g>
        <path
          d="M31 68c-2 8-2 16 0 24"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <path d="M54 66h16v18l9 5c5 3 4 11-3 11H60c-4 0-6-3-6-7z" fill={cream} />
        <path d="M54 72h16" stroke="#d9503c" strokeWidth="4" />
        <path d="M30 20h60l8 24q-9 7-19 1-10 7-19 0-10 7-19 0-10 6-19-1z" fill="#efc65a" />
        <path d="M68 20h22l8 24q-9 7-19 1-4 3-8 3 2-14-3-28z" fill="#cf9a36" />
        <path d="M28 34q32 7 64 0" fill="none" stroke={ink} strokeLinecap="round" strokeWidth="4" />
      </>
    ),
  },
  {
    id: "mooncap",
    name: "Moon cap",
    kind: "Herbs",
    price: 14,
    floor: 11,
    stock: 3,
    note: "Pick it at night. By day it is only a mushroom.",
    glow: "#7fa5ee",
    art: (
      <>
        <path
          d="M50 60h22c-2 18 0 32 8 42 3 5 0 8-5 8H48c-6 0-8-4-5-8 7-10 9-24 7-42z"
          fill={cream}
        />
        <path d="M62 60h10c-2 18 0 32 8 42 3 5 0 8-5 8H62c6-14 5-34 0-50z" fill="#dcc79c" />
        <path d="M14 62c0-30 22-48 46-48s46 18 46 48c0 9-92 9-92 0z" fill="#4c6fb8" />
        <path d="M72 16c20 5 34 22 34 46 0 5-20 7-46 7 22-8 26-32 12-53z" fill="#35508f" />
        <path d="M26 63q34 7 68 0-6 9-34 9t-34-9z" fill="#c9b184" />
        <circle cx="48" cy="34" r="8" fill={cream} />
        <circle cx="74" cy="42" r="6" fill={cream} />
        <circle cx="32" cy="50" r="5" fill={cream} />
        <circle cx="60" cy="54" r="4" fill={cream} />
        <circle cx="90" cy="54" r="4" fill={cream} />
      </>
    ),
  },
  {
    id: "root",
    name: "Thunder root",
    kind: "Herbs",
    price: 18,
    floor: 14,
    stock: 2,
    note: "Tastes of ginger, then of weather.",
    glow: "#f5b13f",
    art: (
      <>
        <path d="M60 36C54 20 42 12 28 12c0 14 12 24 30 26z" fill={leaf} />
        <path d="M60 36c0-16 8-28 24-32 4 14-4 28-22 34z" fill={leafDark} />
        <path
          d="M60 38c-3-12-3-20 0-30"
          fill="none"
          stroke={leaf}
          strokeLinecap="round"
          strokeWidth="5"
        />
        <path d={root} fill="#efab42" />
        <path
          d="M70 33c18 4 20 24 6 31l10 4-24 18 8 4-26 22 14-30-6-2 14-22c12-8 12-18 4-25z"
          fill="#c77a28"
        />
        <path
          d="M44 46q6 3 11 1M42 54q4 2 8 1"
          fill="none"
          stroke="#c77a28"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </>
    ),
  },
  {
    id: "berries",
    name: "Lamp berries",
    kind: "Herbs",
    price: 12,
    floor: 9,
    stock: 3,
    note: "Three to a twig. Enough light to read by.",
    glow: "#ff9b52",
    art: (
      <>
        <path
          d="M16 20C44 14 74 18 100 38M44 17v18M72 22l2 22M96 36l2 20"
          fill="none"
          stroke={leafDark}
          strokeLinecap="round"
          strokeWidth="4.5"
        />
        <path d="M58 18C62 6 74 2 86 6 82 18 72 24 58 18z" fill={leaf} />
        <path d="M26 19c-2 12-10 18-20 18 0-12 8-20 20-18z" fill={leaf} />
        <Lantern x={42} y={42} r={6} s={1.1} />
        <Lantern x={74} y={54} r={-3} s={1.2} />
        <Lantern x={99} y={60} r={-10} s={0.85} />
      </>
    ),
  },
  {
    id: "key",
    name: "Folding key",
    kind: "Tools",
    price: 46,
    floor: 37,
    stock: 1,
    note: "Opens most things. Will not open up about them.",
    glow: "#f0bf5a",
    art: (
      <g transform="rotate(38 60 60)">
        <circle cx="60" cy="28" r="17" fill="none" stroke={brass} strokeWidth="11" />
        <path d="M60 11a17 17 0 0 1 0 34" fill="none" stroke={brassDark} strokeWidth="11" />
        <rect x="54" y="48" width="12" height="64" rx="4" fill={brass} />
        <path d="M60 48h2a4 4 0 0 1 4 4v56a4 4 0 0 1-4 4h-2z" fill={brassDark} />
        <path d="M66 84h18v8H74v6h10v10H66z" fill={brass} />
        <path d="M66 104h18v4H66zM74 92h10v3H74z" fill={brassDark} />
        <circle cx="60" cy="54" r="11" fill={brass} />
        <path d="M60 43a11 11 0 0 1 0 22z" fill={brassDark} />
        <circle cx="60" cy="54" r="4.5" fill={ink} />
        <path
          d="M48 20a15 15 0 0 1 9-7"
          fill="none"
          stroke="#ffe3a0"
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </g>
    ),
  },
  {
    id: "candle",
    name: "Patient candle",
    kind: "Tools",
    price: 16,
    floor: 12,
    stock: 3,
    note: "Burns only while you are looking for something.",
    glow: "#ffc861",
    art: (
      <>
        <path d="M60 4c10 11 14 18 14 24a14 14 0 0 1-28 0c0-6 4-13 14-24z" fill="#f5a13a" />
        <path d="M60 17c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13z" fill="#fff0b8" />
        <path d="M60 36v10" stroke={ink} strokeLinecap="round" strokeWidth="3" />
        <path d="M44 46q16 6 32 0v44H44z" fill={cream} />
        <path d="M64 48q6 0 12-2v44H64z" fill="#dcc79c" />
        <path d="M44 46c0 14 1 18 5 18s3-8 7-8 4 0 4-8z" fill="#fff" />
        <path d="M46 72h7M46 80h7" stroke="#b06a4a" strokeLinecap="round" strokeWidth="3" />
        <circle cx="94" cy="90" r="11" fill="none" stroke={brassDark} strokeWidth="6.5" />
        <path d="M20 88h80c-2 14-14 22-28 22H48c-14 0-26-8-28-22z" fill={brass} />
        <path d="M70 88h30c-2 14-14 22-28 22H60c8-4 12-12 10-22z" fill={brassDark} />
        <rect x="16" y="84" width="88" height="8" rx="4" fill="#efc06a" />
      </>
    ),
  },
  {
    id: "compass",
    name: "Rain compass",
    kind: "Tools",
    price: 58,
    floor: 47,
    stock: 1,
    note: "Points at the nearest cloud. Walk the other way.",
    glow: "#79c0e6",
    art: (
      <>
        <circle cx="60" cy="14" r="8" fill="none" stroke={brassDark} strokeWidth="5.5" />
        <circle cx="60" cy="66" r="44" fill={brass} />
        <path d="M60 22a44 44 0 0 1 0 88c22-20 22-68 0-88z" fill={brassDark} />
        <circle cx="60" cy="66" r="34" fill={cream} />
        <path d="M78 37a34 34 0 0 1-38 56 40 40 0 0 0 38-56z" fill="#e2cfa4" />
        <path
          d="M60 38v5M60 89v5M32 66h5M83 66h5"
          stroke={ink}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
        <path d="M76 45L66 71l-12-10z" fill="#c8452f" />
        <path d="M44 87l10-26 12 10z" fill="#4b7fa8" />
        <circle cx="60" cy="66" r="4.5" fill={ink} />
        <path
          d="M25 58c2-9 6-15 13-20"
          fill="none"
          stroke="#ffe3a0"
          strokeLinecap="round"
          strokeWidth="4"
        />
      </>
    ),
  },
  {
    id: "heart",
    name: "Tin heart",
    kind: "Charms",
    price: 40,
    floor: 32,
    stock: 1,
    note: "Hollow, but it means well. Rattles on Mondays.",
    glow: "#a9c6d8",
    art: (
      <>
        <path
          d="M60 32C54 14 40 6 26 8M60 32c6-18 20-26 34-24"
          fill="none"
          stroke={brassDark}
          strokeDasharray="1 7"
          strokeLinecap="round"
          strokeWidth="5.5"
        />
        <path d={heart} fill="#a8bcc6" />
        <path d="M60 100c22-18 30-46 22-74 11 1 18 10 18 23 0 19-16 35-40 51z" fill="#738b99" />
        <path
          d="M30 50c0-8 4-13 11-14"
          fill="none"
          stroke="#eef6f8"
          strokeLinecap="round"
          strokeWidth="5.5"
        />
        <path d="M60 52a8 8 0 0 1 4 15l3 13H53l3-13a8 8 0 0 1 4-15z" fill={ink} />
        <circle cx="60" cy="34" r="6" fill={brass} />
      </>
    ),
  },
  {
    id: "feather",
    name: "Loan feather",
    kind: "Charms",
    price: 26,
    floor: 21,
    stock: 2,
    note: "The owl wants it back by spring.",
    glow: "#63c3c0",
    art: (
      <>
        <path d={feather} fill="#3f9c9c" />
        <path d="M96 12c6 34-6 66-42 80l-14 2C52 66 70 38 96 12z" fill="#28716f" />
        <path d="M58 40l-4 18 14-24zM74 26l-6 16 14-22z" fill={cream} />
        <path d="M86 58L68 60l22-14zM74 76l-18 0 24-12z" fill={cream} />
        <path
          d="M96 12C66 40 44 72 26 110"
          fill="none"
          stroke={cream}
          strokeLinecap="round"
          strokeWidth="4.5"
        />
      </>
    ),
  },
  {
    id: "star",
    name: "Small star",
    kind: "Charms",
    price: 75,
    floor: 61,
    stock: 1,
    note: "Fell behind the shed. Nobody has asked for it yet.",
    glow: "#ffe27a",
    art: (
      <>
        <path d={dome} fill="#5b7f98" opacity="0.4" />
        <circle cx="60" cy="60" r="28" fill="#ffe9a0" opacity="0.5" />
        <path d={star} fill="#ffcf4a" stroke="#ffcf4a" strokeLinejoin="round" strokeWidth="7" />
        <path
          d="M60 36l7 15 16 2-12 11 3 16-14-8z"
          fill="#ec9f2e"
          stroke="#ec9f2e"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <circle cx="54" cy="58" r="2.4" fill={ink} />
        <circle cx="66" cy="58" r="2.4" fill={ink} />
        <path d="M56 64q4 3 8 0" fill="none" stroke={ink} strokeLinecap="round" strokeWidth="2.4" />
        <path
          d="M38 74V54c0-9 4-15 11-19"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <circle cx="60" cy="16" r="6" fill={brass} />
        <rect x="20" y="88" width="80" height="11" rx="4" fill="#a8623a" />
        <rect x="26" y="98" width="68" height="12" rx="4" fill="#7a4228" />
      </>
    ),
  },
];

/** Every drawing once; the page shows them with <use>. */
export function GoodsSheet() {
  return (
    <>
      {goods.map((g) => (
        <symbol key={g.id} id={`gm-${g.id}`} viewBox="0 0 120 120">
          {g.art}
        </symbol>
      ))}
      <symbol id="gm-coin" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="11" fill={brassDark} />
        <circle cx="12" cy="11.2" r="10.2" fill="#f0bb4c" />
        <circle cx="12" cy="11.2" r="7" fill="#d9962f" />
        <path
          d="M12 6.500l1.5 3.2 3.4.4-2.5 2.3.7 3.4-3.1-1.7-3.1 1.7.7-3.4-2.5-2.3 3.4-.4z"
          fill="#ffe09a"
        />
      </symbol>
      <symbol id="gm-crown" viewBox="0 0 56 26">
        <path d="M2 11v5c0 5 12 9 26 9s26-4 26-9v-5z" fill={brassDark} />
        <ellipse cx="28" cy="11" rx="26" ry="9.5" fill="#f0bb4c" />
        <ellipse cx="28" cy="11" rx="18" ry="6" fill="#d9962f" />
        <path d="M20 13l-2-5 6 2 4-4 4 4 6-2-2 5z" fill="#ffe09a" />
      </symbol>
      <symbol id="gm-bit" viewBox="0 0 40 20">
        <path d="M2 8v4c0 4 8 7 18 7s18-3 18-7V8z" fill="#7d8b96" />
        <ellipse cx="20" cy="8" rx="18" ry="7" fill="#d3dde1" />
        <ellipse cx="20" cy="8" rx="11.5" ry="4" fill="#a9b7bf" />
      </symbol>
    </>
  );
}
