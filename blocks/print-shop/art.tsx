import type { ReactNode } from "react";
import type { ArtId } from "./data";
import s from "./print-shop.module.css";

/**
 * Five pieces of artwork, each kept as four separations like on a real press.
 * Every shape takes the ink of the layer it is used in; mixed colours only come from overprinting.
 * Units are millimetres, 3 mm of bleed included.
 */
export const INKS = ["c", "m", "y", "k"] as const;
export type Ink = (typeof INKS)[number];

const PEAR =
  "M0-95C22-95 26-70 31-45C37-12 68 0 68 42C68 78 37 98 0 98C-37 98-68 78-68 42C-68 0-37-12-31-45C-26-70-22-95 0-95Z";
const SUN = "M128 94A38 38 0 0 1 204 94Z";
const RIPPLES = "M130 101H202V106H130ZM141 114H191V119H141ZM152 127H180V132H152Z";

const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round" } as const;

const bars = (x: number, y: number, widths: number[]) =>
  widths.map((w, i) => `M${x} ${y + i * 9}h${w}v3h${-w}Z`).join("");

const ART: Record<ArtId, { size: [number, number] } & Record<Ink, ReactNode>> = {
  card: {
    size: [61, 91],
    c: <path d="M30.5 11L50 33H30.5ZM11 33H50L30.5 64Z" />,
    m: <path fillRule="evenodd" d="M0 0H61V91H0ZM30.5 11L11 33L30.5 64L50 33ZM11 33H30.5V64Z" />,
    y: <path d="M30.5 11V33H11ZM30.5 33H50L30.5 64Z" />,
    k: (
      <>
        <path d="M30.5 64C31 69 41 63 43 67S50 70 51.5 65" {...line} strokeWidth="0.8" />
        <text letterSpacing="-0.02em" x="9.4" y="77" fontSize="9.8">
          Lindqvist
        </text>
        <text letterSpacing="-0.02em" x="9.5" y="81.6" fontSize="4.7">
          Kites made to order
        </text>
      </>
    ),
  },
  flyer: {
    size: [216, 154],
    c: <path fillRule="evenodd" d={`M0 0H216V154H0Z${SUN}${RIPPLES}`} />,
    m: <path fillRule="evenodd" d={`M0 94H216V154H0Z${SUN}${RIPPLES}`} />,
    y: <path d={SUN + RIPPLES} />,
    k: (
      <>
        <text letterSpacing="-0.02em" x="12" y="34" fontSize="34">
          Swim the
        </text>
        <text letterSpacing="-0.02em" x="12" y="58" fontSize="34">
          reservoir
        </text>
        <text letterSpacing="-0.02em" x="12.5" y="74" fontSize="12">
          Sunday 13 June, 7 am
        </text>
      </>
    ),
  },
  poster: {
    size: [426, 303],
    c: <path d={PEAR} transform="translate(236 172) scale(1.12)" />,
    m: <path d={PEAR} transform="translate(332 170) rotate(12) scale(1.12)" />,
    y: <path d="M196 0H426V303H196Z" />,
    k: (
      <>
        <path d="M236 68C236 54 240 46 248 38" {...line} strokeWidth="6" />
        <path d="M354 68C358 54 364 46 374 42" {...line} strokeWidth="6" />
        <text letterSpacing="-0.02em" x="16" y="86" fontSize="98">
          Pear
        </text>
        <text letterSpacing="-0.02em" x="16" y="152" fontSize="98">
          Day
        </text>
        <text letterSpacing="-0.02em" x="18" y="262" fontSize="19">
          Saturday 9 October
        </text>
        <text letterSpacing="-0.02em" x="18" y="282" fontSize="19">
          The walled garden
        </text>
      </>
    ),
  },
  cover: {
    size: [426, 154],
    c: <path d="M262 74H322A17 17 0 1 1 354 68A46 46 0 0 1 262 74ZM264 74L232 56V74Z" />,
    m: <path d="M274 74H326A26 26 0 0 1 274 74ZM353 58L370 65L353 71Z" />,
    y: <path d="M0 0H426V154H0Z" />,
    k: (
      <>
        <circle cx="342" cy="61" r="2.6" />
        <path d="M302 119V134M316 118V134M236 134H396" {...line} strokeWidth="3" />
        <text letterSpacing="-0.02em" x="222" y="34" fontSize="31">
          Birds of the cut
        </text>
        <text letterSpacing="-0.02em" x="14" y="138" fontSize="12">
          Askerby Canal Group
        </text>
      </>
    ),
  },
  inside: {
    size: [426, 154],
    c: (
      <path
        d="M300 26C324 26 340 62 340 86A40 40 0 0 1 260 86C260 62 276 26 300 26Z"
        transform="translate(12 8)"
      />
    ),
    m: (
      <path
        d="M352 44C372 44 386 72 386 94A34 34 0 0 1 318 94C318 72 332 44 352 44Z"
        transform="translate(12 8)"
      />
    ),
    y: <path d="M120 0H213V154H120Z" />,
    k: (
      <>
        <text letterSpacing="-0.02em" x="12" y="36" fontSize="34">
          Nests
        </text>
        <text letterSpacing="-0.02em" x="222" y="30" fontSize="34">
          Eggs
        </text>
        <path d={bars(12, 52, [92, 86, 95, 80, 90, 94, 60])} />
      </>
    ),
  },
};

/** Defines all separations once; the page only ever refers to them. */
export function Separations() {
  return (
    <svg className={s.hidden} aria-hidden="true">
      <defs>
        {(Object.keys(ART) as ArtId[]).flatMap((id) =>
          INKS.map((ink) => (
            <symbol
              key={`${id}-${ink}`}
              id={`print-${id}-${ink}`}
              viewBox={`0 0 ${ART[id].size.join(" ")}`}
            >
              {ART[id][ink]}
            </symbol>
          )),
        )}
      </defs>
    </svg>
  );
}
