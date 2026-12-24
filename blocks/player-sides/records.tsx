import type { ReactNode } from "react";

export type Side = "a" | "b";
export type Track = { name: string; length: number };
export type RecordData = {
  title: string;
  artist: string;
  year: number;
  /** Label paper, and the ink on it. */
  paper: string;
  ink: string;
  bpm: number;
  art: ReactNode;
  sides: Record<Side, { note: string; tracks: Track[] }>;
};

const t = (name: string, min: number, sec: number): Track => ({ name, length: min * 60 + sec });

const ferry = (
  <>
    <path fill="#d63a2b" d="M0 0h200v200H0z" />
    <circle cx="112" cy="92" r="56" fill="#f2e3c6" />
    <path
      fill="#17191b"
      d="M0 112h200v7H0zM0 126h200v10H0zM0 144h200v13H0zM0 166h200v34H0zM38 104h58l7-15H31zM48 86h34v-9H48zM56 74h8V60h-8z"
    />
    <path fill="#f2e3c6" d="M74 128h72v5H74zM88 147h46v6H88zM98 169h28v5H98z" />
  </>
);

const orchard = (
  <>
    <path fill="#2f5d49" d="M0 0h200v200H0z" />
    {[0, 1, 2, 3].flatMap((y) =>
      [0, 1, 2, 3].map((x) => {
        const cx = 34 + x * 44;
        const cy = 36 + y * 44;
        const fill = (x * 3 + y * 5) % 7 === 2 ? "#ef8b3a" : (x + y) % 3 ? "#e9dfc4" : "#8fae7c";
        return (
          <g key={`${x}${y}`} fill={fill}>
            <circle cx={cx} cy={cy} r="16" />
            <path d={`M${cx} ${cy - 13}q1-11 11-12q0 11-11 12z`} />
          </g>
        );
      }),
    )}
  </>
);

const kite = (
  <>
    <path fill="#b9c9d2" d="M0 0h200v200H0z" />
    <path fill="#f5efe2" d="M0 156 200 116v84H0z" />
    <path fill="#20303c" d="m122 22 46 40-58 74-38-60z" />
    <path fill="#e9b23c" d="m122 22-12 114-38-60z" />
    <path
      fill="none"
      stroke="#20303c"
      strokeWidth="2.5"
      d="M110 136c-4 24-34 14-40 32s-30 8-44 22"
    />
    <path fill="#d2452f" d="m84 146 14 2-9 11zM54 176l14 1-8 11z" />
  </>
);

export const records: RecordData[] = [
  {
    title: "Night Ferry",
    artist: "Ondine Vesk",
    year: 1978,
    paper: "#d63a2b",
    ink: "#fff6e6",
    bpm: 82,
    art: ferry,
    sides: {
      a: {
        note: "Taped over two crossings in the ship’s empty dining room. The low hum under every song is the engine, and nobody could switch it off.",
        tracks: [
          t("Last Car Aboard", 3, 42),
          t("Harbour Lights Out", 4, 28),
          t("Deck Chairs", 2, 56),
          t("Halfway Is Nowhere", 5, 14),
        ],
      },
      b: {
        note: "The way back, recorded at dawn with half the band asleep. Vesk plays the bass herself on the last two songs.",
        tracks: [
          t("Coffee at Four", 3, 8),
          t("The Other Coast", 4, 51),
          t("Salt on the Window", 3, 36),
          t("Keys, Coat, Home", 4, 5),
        ],
      },
    },
  },
  {
    title: "Slow Orchard",
    artist: "The Pell Brothers",
    year: 1971,
    paper: "#e98a3c",
    ink: "#2b1a0c",
    bpm: 70,
    art: orchard,
    sides: {
      a: {
        note: "Three brothers, one barn and a borrowed tape machine. Windows open, so there are bees on the second song.",
        tracks: [
          t("Ladder in the Grass", 4, 2),
          t("Bees Again", 3, 19),
          t("Windfall", 2, 48),
          t("Uncle’s Truck", 3, 55),
        ],
      },
      b: {
        note: "Side B was meant to be a rehearsal. They listened once, liked the mistakes, and went picking.",
        tracks: [
          t("Pears Don’t Wait", 3, 31),
          t("Barn Door", 5, 6),
          t("Cold Cider", 2, 39),
          t("First Frost", 4, 44),
        ],
      },
    },
  },
  {
    title: "Kite Weather",
    artist: "Mira Tolland",
    year: 1983,
    paper: "#e9b23c",
    ink: "#20303c",
    bpm: 96,
    art: kite,
    sides: {
      a: {
        note: "Written on a beach with no wind for a week. On the eighth day it came, and she finished the record by the evening.",
        tracks: [
          t("Nine Knots", 3, 12),
          t("String and Paper", 2, 58),
          t("Hold This", 4, 17),
          t("Up, Mostly", 3, 47),
        ],
      },
      b: {
        note: "Slower and closer to the ground. The clicking on the third song is a real kite reel.",
        tracks: [
          t("Tangle", 2, 44),
          t("Low Tide Walk", 4, 33),
          t("Reel Song", 3, 21),
          t("Fold It Away", 5, 2),
        ],
      },
    },
  },
];

export const clock = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

/** Seconds at which each track starts, with the length of the whole side at the end. */
export const starts = (tracks: Track[]) => {
  const all = [0];
  for (const x of tracks) all.push(all[all.length - 1] + x.length);
  return all;
};

export const trackAt = (tracks: Track[], sec: number) => {
  const from = starts(tracks);
  const i = from.findIndex((_, n) => sec < from[n + 1]);
  return i < 0 ? tracks.length - 1 : i;
};

/** Steady noise from two numbers, 0 to 1. */
export const noise = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
