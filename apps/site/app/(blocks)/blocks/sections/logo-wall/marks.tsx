import type { ReactNode } from "react";

/** Invented clients. `face` picks a font variable, `size` is relative to the disc radius. */
export type Client = {
  name: string;
  face: "wide" | "round" | "slab" | "tall" | "mono" | "serif";
  size: number;
  /** Disc radius relative to the base radius. */
  r: number;
  /** Where it drops from (0 to 1 across the stage) and the tilt it settles towards, in degrees. */
  x: number;
  tilt: number;
  stack?: boolean;
  light?: boolean;
  glyph?: ReactNode;
};

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.4 } as const;

export const clients: Client[] = [
  {
    name: "Oldwick",
    face: "wide",
    size: 0.23,
    r: 1,
    x: 0.1,
    tilt: -4,
    glyph: <path d="M12 3 22 20H2Z M12 11v4" {...line} strokeLinejoin="round" />,
  },
  {
    name: "tellu",
    face: "round",
    size: 0.36,
    r: 1.04,
    x: 0.88,
    tilt: 3,
  },
  {
    name: "Mott & Reed",
    face: "serif",
    size: 0.26,
    r: 0.96,
    x: 0.22,
    tilt: 6,
  },
  {
    name: "FERRIS",
    face: "tall",
    size: 0.42,
    r: 1.08,
    x: 0.76,
    tilt: -7,
    stack: true,
    glyph: <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" {...line} strokeWidth={2} />,
  },
  {
    name: "Pim",
    face: "slab",
    size: 0.62,
    r: 1,
    x: 0.6,
    tilt: 9,
    light: true,
  },
  {
    name: "northlot",
    face: "mono",
    size: 0.23,
    r: 1,
    x: 0.95,
    tilt: 5,
    glyph: <path d="M3 3h8v8H3zM13 13h8v8h-8z" fill="currentColor" />,
  },
  {
    name: "KOBALT",
    face: "wide",
    size: 0.22,
    r: 1.04,
    x: 0.32,
    tilt: -6,
    stack: true,
    glyph: <path d="M12 1.5 21 7v10l-9 5.5L3 17V7Z M3 7l9 5.5L21 7 M12 12.5V22" {...line} />,
  },
  {
    name: "sundae",
    face: "round",
    size: 0.28,
    r: 0.96,
    x: 0.03,
    tilt: -3,
    glyph: <path d="M2 14a10 10 0 0 1 20 0ZM5 17h14v3H5z" fill="currentColor" />,
  },
  {
    name: "Harrow",
    face: "slab",
    size: 0.32,
    r: 1,
    x: 0.14,
    tilt: 4,
  },
  {
    name: "VANTO",
    face: "tall",
    size: 0.52,
    r: 0.96,
    x: 0.84,
    tilt: 7,
  },
  {
    name: "Lune",
    face: "serif",
    size: 0.42,
    r: 1.04,
    x: 0.87,
    tilt: -8,
    glyph: <path d="M15 2a10 10 0 1 0 0 20 12 12 0 0 1 0-20Z" fill="currentColor" />,
  },
  {
    name: "gridmoor",
    face: "mono",
    size: 0.23,
    r: 1,
    x: 0.92,
    tilt: -4,
    stack: true,
    glyph: (
      <path
        d="M3 3h4v4H3zM10 3h4v4h-4zM17 3h4v4h-4zM3 10h4v4H3zM17 10h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4z"
        fill="currentColor"
      />
    ),
  },
  {
    name: "ALDER",
    face: "wide",
    size: 0.28,
    r: 0.92,
    x: 0.08,
    tilt: 3,
  },
  {
    name: "wavelet",
    face: "round",
    size: 0.26,
    r: 1.08,
    x: 0.72,
    tilt: 8,
    stack: true,
    glyph: (
      <path d="M1 9c4-6 7-6 11 0s7 6 11 0M1 17c4-6 7-6 11 0s7 6 11 0" {...line} strokeWidth={2.8} />
    ),
  },
  {
    name: "Bodil",
    face: "slab",
    size: 0.3,
    r: 0.96,
    x: 0.16,
    tilt: -5,
    glyph: <path d="M4 2h9a5 5 0 0 1 2 9.6A5.5 5.5 0 0 1 13 22H4Z" fill="currentColor" />,
  },
];

export function Mark({ c }: { c: Client }) {
  return (
    <>
      {c.glyph && (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {c.glyph}
        </svg>
      )}
      <span>{c.name}</span>
    </>
  );
}
