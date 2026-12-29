/** The car in four views, one scale (186 units to the metre), ground at y 280. */
export type Region = {
  id: string;
  d: string;
  /** The same panel seen again from another side: clickable, but not a second tab stop. */
  echo?: boolean;
  /** Larger invisible target for thin panels. */
  hit?: string;
  /** Where the damage sits, and how large it is drawn. */
  at?: [number, number];
  size?: number;
  /** Reflection line: from x, from y, to x, to y. */
  line?: [number, number, number, number];
};

export type View = {
  id: "left" | "front" | "right" | "rear";
  name: string;
  width: number;
  mirror?: boolean;
  regions: Region[];
};

const shoulder = (x: number) => 138 - (x - 124) * 0.0186;
const along = (from: number, to: number): Region["line"] => [
  from,
  shoulder(from),
  to,
  shoulder(to),
];

const side = (s: "left" | "right"): Region[] => [
  {
    id: "bonnet",
    echo: true,
    d: "M64 132Q130 104 262 92L285 97Q185 104 112 119Z",
  },
  {
    id: "roof",
    echo: true,
    d: "M372 30Q400 14 480 12Q620 10 742 42L684 38Q600 24 480 26Q410 28 388 40Z",
  },
  {
    id: "front-bumper",
    echo: true,
    d: "M40 168L98 160L104 192A68 68 0 0 0 99.4 240H70L52 236Q38 226 38 200Z",
  },
  {
    id: "rear-bumper",
    echo: true,
    d: "M764 156L816 150L820 205Q820 232 800 238L720.6 240A68 68 0 0 0 717 194Z",
  },
  {
    id: `${s}-wing`,
    d: "M112 119Q185 104 285 97L300 101L296 240H230.6A68 68 0 0 0 104 192L98 160L122 150Z",
    at: [256, shoulder(256)],
    size: 0.85,
    line: along(124, 299),
  },
  {
    id: `${s}-front-door`,
    d: "M300 101L482 95L484 208H298Z",
    at: [386, shoulder(386)],
    line: along(299, 483),
  },
  {
    id: `${s}-rear-door`,
    d: "M482 95L642 90Q646 130 622 162.5A68 68 0 0 0 588.4 208H484Z",
    at: [556, shoulder(556)],
    line: along(483, 641),
  },
  {
    id: `${s}-rear-wing`,
    d: "M642 90L716 87L684 38L742 42Q760 47 766 58L784 96Q772 120 768 152L717 194A68 68 0 0 0 622 162.5Q646 130 642 90Z",
    at: [708, shoulder(708)],
    line: along(641, 769),
  },
  {
    id: `${s}-sill`,
    d: "M298 208H588.4A68 68 0 0 0 589.4 240H296Z",
    hit: "M297 208H588V304H296Z",
    at: [440, 225],
    size: 0.5,
    line: [298, 225, 587, 225],
  },
];

export const VIEWS: View[] = [
  { id: "left", name: "Left side", width: 860, regions: side("left") },
  {
    id: "front",
    name: "Front",
    width: 380,
    regions: [
      {
        id: "roof",
        d: "M112 32Q120 14 150 13H230Q260 14 268 32Q190 22 112 32Z",
        hit: "M104 36V-8H276V36Q190 24 104 36Z",
        at: [190, 19],
        size: 0.4,
      },
      {
        id: "bonnet",
        d: "M78 98Q190 88 302 98L314 122L270 147Q190 153 110 147L66 122Z",
        at: [236, 121],
        size: 0.8,
        line: [72, 121, 308, 121],
      },
      {
        id: "right-headlamp",
        d: "M62 125L108 150L101 166L36 154Q36 134 42 122Z",
        at: [70, 145],
        size: 0.55,
      },
      {
        id: "left-headlamp",
        d: "M318 125L272 150L279 166L344 154Q344 134 338 122Z",
        at: [310, 145],
        size: 0.55,
      },
      {
        id: "front-bumper",
        d: "M30 160L101 173H279L350 160L352 225Q350 246 330 246H50Q30 246 28 225Z",
        at: [302, 194],
        size: 0.8,
        line: [31, 194, 349, 194],
      },
    ],
  },
  { id: "right", name: "Right side", width: 860, mirror: true, regions: side("right") },
  {
    id: "rear",
    name: "Rear",
    width: 380,
    regions: [
      {
        id: "roof",
        echo: true,
        d: "M112 32Q120 14 150 13H230Q260 14 268 32Q190 24 112 32Z",
      },
      {
        id: "boot",
        d: "M90 98Q190 106 290 98L298 166Q190 173 82 166Z",
        at: [242, 124],
        size: 0.8,
        line: [87, 124, 293, 124],
      },
      {
        id: "left-tail-lamp",
        d: "M82 104L56 104Q38 112 34 152L78 160Z",
        at: [60, 132],
        size: 0.55,
      },
      {
        id: "right-tail-lamp",
        d: "M298 104L324 104Q342 112 346 152L302 160Z",
        at: [320, 132],
        size: 0.55,
      },
      {
        id: "rear-bumper",
        d: "M32 159L82 172Q190 179 298 172L348 159L352 225Q350 246 330 246H50Q30 246 28 225Z",
        at: [78, 203],
        size: 0.85,
        line: [29, 203, 351, 203],
      },
    ],
  },
];
