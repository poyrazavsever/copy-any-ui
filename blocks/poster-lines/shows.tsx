import type { ReactNode } from "react";
import s from "./poster-lines.module.css";

/** A word on a rail. `at` is the share of the rail's free space that sits in front of it. */
export type Word = { text: string; at: number; note?: Note };
export type Note = { text: string; art?: ReactNode };
export type Show = {
  id: string;
  month: string;
  name: string;
  /** The rail whose note stands open when the show arrives. */
  lead: { wide: number; tall: number };
  /** Six rails for wide windows, eight for tall ones. The first four (or five) are the title. */
  wide: Word[][];
  tall: Word[][];
};

const w = (text: string, at = 0, note?: Note): Word => ({ text, at, note });

const hours: Note = { text: "Tuesday to Sunday, ten to six. Thursdays until nine." };

/** A rope: every part is laid over the ones before it, so it can pass over and under itself. */
function Rope({ parts }: { parts: string[] }) {
  return parts.map((d) => (
    <g key={d} strokeLinecap="butt">
      <path d={d} strokeWidth="6.6" />
      <path d={d} strokeWidth="4" className={s.gap} />
    </g>
  ));
}

/* The drawings: one line weight, 64 by 64, drawn in the ink of the page. */
const tally = (
  <>
    {[0, 1, 2].map((x) =>
      [0, 1].map((y) => (
        <path
          key={`${x}${y}`}
          transform={`translate(${x * 21 + 2} ${y * 31 + 4})`}
          d="M2 0v24M6.5 0v24M11 0v24M15.5 0v24M-1 19 18 5"
        />
      )),
    )}
  </>
);

const art = {
  tally,
  paint: (
    <path d="M10 22h34v36a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3ZM8 15h38v7H8zM12 15a15 12 0 0 1 30 0M10 34c5 0 5 7 9 7s3-5 7-5 3 13 7 13 3-11 11-11" />
  ),
  screw: (
    <path d="M20 5h24l-4 8H24ZM32 5v4M27 13v32l5 14 5-14V13M27 21l10-4M27 28l10-4M27 35l10-4M27 42l10-4M28 49l8-4" />
  ),
  chair: (
    <path d="M17 3v58M43 3v36M17 9h26M17 16h26M17 23h26M17 39h26l9 6H25ZM52 45v16M25 45v16M43 45v9M17 51l8 4M25 55h27" />
  ),
  watch: (
    <path d="M32 18a22 22 0 1 0 .01 0ZM32 40V26M32 40l9 5M28 12h8v6h-8zM32 12V8M27 4h10v4H27zM32 22v2M50 40h-2M14 40h2M32 58v-2" />
  ),
  sundial: (
    <path d="M4 46c0-7 12-12 28-12s28 5 28 12-12 12-28 12S4 53 4 46ZM32 46V12L49 43ZM32 46 12 41M32 46l-7-10M32 46H9M32 46 16 53" />
  ),
  ticket: (
    <path d="M4 20h56v8a4 4 0 0 0 0 8v8H4v-8a4 4 0 0 0 0-8ZM44 20v4M44 28v4M44 36v4M12 28h22M12 35h14" />
  ),
  door: <path d="M14 60V5h36v55M4 60h56M14 5l22 7v52L14 60M31 37v5M42 60V13" />,
  coil: (
    <path d="M32 36c-3 0-3-4 0-4s6 1 6 3-3 5-7 5-10-2-10-6 5-8 12-8 15 4 15 9-7 11-17 11S11 40 11 33s9-14 22-14 24 6 24 15-10 17-25 17c-10 0-18-2-24-6" />
  ),
  eight: (
    <Rope
      parts={[
        "M2 12C16 12 22 22 32 32C38 38 42 45 49 45",
        "M49 45C56 45 61 39 61 32C61 25 56 19 49 19C42 19 38 26 32 32C26 38 22 45 15 45",
        "M15 45C8 45 3 39 3 32C3 27 7 23 12 23C28 23 36 54 62 54",
      ]}
    />
  ),
  boat: (
    <path d="M5 42h54l-7 13H13ZM31 42V6L52 36H31M27 42V14L12 36h15M2 61c5 0 5-3 10-3s5 3 10 3 5-3 10-3 5 3 10 3 5-3 10-3 5 3 10 3" />
  ),
  loop: (
    <Rope
      parts={[
        "M1 20C12 20 18 25 30 25C46 25 46 39 30 39C18 39 12 44 1 44",
        "M63 20C52 20 46 25 34 25C18 25 18 39 34 39C46 39 52 44 63 44",
        "M31 25C46 25 46 39 31 39",
      ]}
    />
  ),
  onion: (
    <path d="M32 14c-4 9-23 12-23 28 0 11 10 17 23 17s23-6 23-17c0-16-19-19-23-28ZM32 14c-3 12-11 15-11 28 0 8 4 14 11 17M32 14c3 12 11 15 11 28 0 8-4 14-11 17M32 14V3M32 14 25 4M32 14l7-10M28 59l-2 4M36 59l2 4M32 59v4" />
  ),
  pot: (
    <path d="M10 26h44v28a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6ZM6 20h52v6H6zM27 20v-5h10v5M10 34H3v8h7M54 34h7v8h-7M22 9c0-3 3-3 3-6M32 9c0-3 3-3 3-6M42 9c0-3 3-3 3-6" />
  ),
  ladle: (
    <path d="M46 40V8c0-6 8-6 8 0v3M42 40V8c0-11 16-11 16 0v3h-4M10 40h36c0 12-8 20-18 20s-18-8-18-20ZM16 46c2 5 5 8 10 9" />
  ),
  bowls: (
    <>
      {Array.from({ length: 40 }, (_, i) => i).map((i) => (
        <path
          key={i}
          transform={`translate(${(i % 5) * 13 + 1} ${Math.floor(i / 5) * 8 + 1})`}
          d="M0 0h10c0 7-10 7-10 0Z"
        />
      ))}
    </>
  ),
};

export const shows: Show[] = [
  {
    id: "chair",
    month: "March",
    name: "Thirty years of the same chair",
    lead: { wide: 3, tall: 4 },
    wide: [
      [w("Thirty", 0, { art: art.tally, text: "One kitchen, one chair, 1991 to 2021." })],
      [
        w("Years", 0.42, {
          art: art.paint,
          text: "Blue, then cream, then green, then blue again.",
        }),
        w("of"),
      ],
      [
        w("the", 0),
        w("Same", 0.34, { art: art.screw, text: "Eleven screws. Three of them original." }),
      ],
      [w("Chair", 0.42, { art: art.chair, text: "Lent out twice. It always came back." })],
      [w("4–29", 0, hours), w("Mar", 0.86)],
      [w("Hall", 0.52, { text: "Up the stairs and left. The chair is by the window." }), w("two")],
    ],
    tall: [
      [w("Thirty", 0, { art: art.tally, text: "One kitchen, one chair, 1991 to 2021." })],
      [w("Years", 1, { art: art.paint, text: "Blue, then cream, then green, then blue again." })],
      [w("of", 0), w("the", 0.3)],
      [w("Same", 0.9, { art: art.screw, text: "Eleven screws. Three of them original." })],
      [w("Chair", 0, { art: art.chair, text: "Lent out twice. It always came back." })],
      [w("4–29", 0, hours)],
      [w("Mar", 1)],
      [w("Hall", 0, { text: "Up the stairs and left. The chair is by the window." }), w("two", 1)],
    ],
  },
  {
    id: "late",
    month: "May",
    name: "A short history of being late",
    lead: { wide: 1, tall: 1 },
    wide: [
      [
        w("A", 0.3),
        w("Short", 0.1, { art: art.watch, text: "Forty minutes to see it all. Take fifty." }),
      ],
      [w("History", 0, { art: art.sundial, text: "It starts with a sundial on a cloudy day." })],
      [
        w("of", 0.36),
        w("being", 0, {
          art: art.ticket,
          text: "Eighty tickets for trains that had already left.",
        }),
      ],
      [w("Late", 0.96, { art: art.door, text: "Doors close at six. We never really mean it." })],
      [w("6–31", 0.2, hours), w("May", 0)],
      [w("Hall", 0, { text: "Ground floor, straight ahead. No need to run." }), w("one", 0.8)],
    ],
    tall: [
      [
        w("A", 0),
        w("Short", 1, { art: art.watch, text: "Forty minutes to see it all. Take fifty." }),
      ],
      [w("History", 0, { art: art.sundial, text: "It starts with a sundial on a cloudy day." })],
      [w("of", 0.55)],
      [
        w("Being", 0, {
          art: art.ticket,
          text: "Eighty tickets for trains that had already left.",
        }),
      ],
      [w("Late", 1, { art: art.door, text: "Doors close at six. We never really mean it." })],
      [w("6–31", 1, hours)],
      [w("May", 0)],
      [w("Hall", 0, { text: "Ground floor, straight ahead. No need to run." }), w("one", 1)],
    ],
  },
  {
    id: "knots",
    month: "September",
    name: "Every knot my father knew",
    lead: { wide: 1, tall: 1 },
    wide: [
      [w("Every", 0.5, { art: art.coil, text: "Fifty-two knots in white rope, one a week." })],
      [
        w("Knot", 0, { art: art.eight, text: "The figure eight. It holds, and it lets go." }),
        w("my", 0.2),
      ],
      [
        w("Father", 0.72, {
          art: art.boat,
          text: "Deckhand, roofer, tier of other people’s laces.",
        }),
      ],
      [w("Knew", 0.12, { art: art.loop, text: "The last one has no name. Ask the guard." })],
      [w("2–27", 0.42, hours), w("Sep", 0.58)],
      [w("Hall", 0, { text: "Up the stairs and right. You may touch the rope." }), w("six", 0)],
    ],
    tall: [
      [w("Every", 0, { art: art.coil, text: "Fifty-two knots in white rope, one a week." })],
      [w("Knot", 1, { art: art.eight, text: "The figure eight. It holds, and it lets go." })],
      [w("my", 0.2)],
      [w("Father", 1, { art: art.boat, text: "Deckhand, roofer, tier of other people’s laces." })],
      [w("Knew", 0, { art: art.loop, text: "The last one has no name. Ask the guard." })],
      [w("2–27", 0, hours)],
      [w("Sep", 1)],
      [w("Hall", 0, { text: "Up the stairs and right. You may touch the rope." }), w("six", 1)],
    ],
  },
  {
    id: "soup",
    month: "November",
    name: "How to cook soup for forty",
    lead: { wide: 2, tall: 2 },
    wide: [
      [w("How", 0, { art: art.onion, text: "Step one is always an onion." }), w("to", 0.55)],
      [w("Cook", 0.3, { art: art.pot, text: "The pot is from a school that closed in 1978." })],
      [
        w("Soup", 0, { art: art.ladle, text: "Served on Fridays at one, while it lasts." }),
        w("for", 0),
      ],
      [w("Forty", 0.98, { art: art.bowls, text: "Forty bowls, no two from the same house." })],
      [w("4–29", 0.12, hours), w("Nov", 0.1)],
      [w("Hall", 0.64, { text: "Ground floor, straight ahead. Follow the smell." }), w("one", 0)],
    ],
    tall: [
      [w("How", 0, { art: art.onion, text: "Step one is always an onion." }), w("to", 1)],
      [w("Cook", 1, { art: art.pot, text: "The pot is from a school that closed in 1978." })],
      [w("Soup", 0, { art: art.ladle, text: "Served on Fridays at one, while it lasts." })],
      [w("for", 0.6)],
      [w("Forty", 0, { art: art.bowls, text: "Forty bowls, no two from the same house." })],
      [w("4–29", 1, hours)],
      [w("Nov", 0)],
      [w("Hall", 0, { text: "Ground floor, straight ahead. Follow the smell." }), w("one", 1)],
    ],
  },
];
