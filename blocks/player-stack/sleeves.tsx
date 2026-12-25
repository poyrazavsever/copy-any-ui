import type { ReactNode } from "react";

export type Sleeve = {
  title: string;
  artist: string;
  year: number;
  note: string;
  seconds: number;
  /** The colour of the card, and of the print on it. */
  card: string;
  print: string;
  art: ReactNode;
  /** What the room turns into: ground, body, glow, spark. White text has to stay readable on the first two. */
  room: [string, string, string, string];
  /** Beats a minute, root note, four chords in steps from the root, and the voice. */
  tune: { pace: number; root: number; steps: number[]; wave: OscillatorType };
};

const wave = (y: number, by: number) =>
  `M0 ${y}${[0, 1, 2, 3].map((i) => `q37.5 ${i % 2 ? by : -by} 75 0`).join("")}V300H0Z`;

/** Eight invented records. Every cover is one idea in three or four colours. */
export const sleeves: Sleeve[] = [
  {
    title: "Cold Swim Club",
    artist: "Bertil Kane",
    year: 1981,
    note: "Four friends, one tape machine and the changing room of a lido.",
    seconds: 214,
    card: "#f6cf3f",
    print: "#123a6b",
    art: (
      <>
        <circle cx="150" cy="172" r="82" fill="#e8452c" />
        <path d={wave(176, 34)} fill="#123a6b" />
        <path d={wave(214, 34)} fill="#2f7fd1" />
        <path d={wave(252, 34)} fill="#a9d8f2" />
      </>
    ),
    room: ["#0a2347", "#12488a", "#d99f1c", "#e8452c"],
    tune: { pace: 92, root: 45, steps: [0, 3, 5, 3], wave: "triangle" },
  },
  {
    title: "Nine Stairs Up",
    artist: "Ada Brisk Trio",
    year: 1974,
    note: "Piano jazz recorded on a landing, because the piano got stuck there.",
    seconds: 262,
    card: "#f3b3c0",
    print: "#7c1220",
    art: (
      <>
        <path
          d="M0 300V262H38V228H76V194H114V160H152V126H190V92H228V58H266V44H300V300Z"
          fill="#b8202c"
        />
        <path d="M76 300V262H114V228H152V194H190V160H228V126H266V92H300V300Z" fill="#7c1220" />
        <circle cx="76" cy="122" r="38" fill="#fff3e2" />
      </>
    ),
    room: ["#3d0812", "#8a1626", "#e06a7f", "#f3b3c0"],
    tune: { pace: 76, root: 43, steps: [0, 5, 2, 7], wave: "sine" },
  },
  {
    title: "Greenhouse Radio",
    artist: "Oma Lindqvist",
    year: 1979,
    note: "Slow organ music, made for tomatoes. They grew very well.",
    seconds: 305,
    card: "#0f3b2e",
    print: "#d9f0b4",
    art: (
      <>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${20 + i * 66} 0)`}>
            <path
              d={`M0 300V${[176, 92, 134, 66][i]}a31 31 0 0 1 62 0V300Z`}
              fill={["#2f8f5b", "#9fd36a", "#2f8f5b", "#d9f0b4"][i]}
            />
            <circle
              cx="31"
              cy={[176, 92, 134, 66][i]}
              r="16"
              fill={["#d9f0b4", "#0f3b2e", "#f0643c", "#2f8f5b"][i]}
            />
          </g>
        ))}
      </>
    ),
    room: ["#062019", "#125c42", "#6fae45", "#f0643c"],
    tune: { pace: 68, root: 41, steps: [0, 7, 5, 3], wave: "sine" },
  },
  {
    title: "Glass Weather",
    artist: "Pola Winterhalt",
    year: 1984,
    note: "Synths left out in the rain for a night, then played the next morning.",
    seconds: 248,
    card: "#4032e0",
    print: "#ffffff",
    art: (
      <>
        <path d="M36 168A114 114 0 0 1 150 54V168Z" fill="#ff6a4d" />
        <path d="M150 54A114 114 0 0 1 264 168H150Z" fill="#d6c8ff" />
        <path d="M36 168H150V282A114 114 0 0 1 36 168Z" fill="#d6c8ff" />
        <path d="M150 168H264A114 114 0 0 1 150 282Z" fill="#14104f" />
        <circle cx="150" cy="168" r="40" fill="#4032e0" />
        <path d="M150 128A40 40 0 0 1 150 208Z" fill="#ff6a4d" />
      </>
    ),
    room: ["#120d4a", "#3527bd", "#8a6cff", "#ff6a4d"],
    tune: { pace: 104, root: 45, steps: [0, 8, 3, 10], wave: "sawtooth" },
  },
  {
    title: "Low Orbit",
    artist: "Tin Harbour",
    year: 1977,
    note: "Two drummers going round one microphone until the tape ran out.",
    seconds: 331,
    card: "#ece4d3",
    print: "#231f20",
    art: (
      <>
        <clipPath id="stack-orbit">
          <path d="M0 44H300V300H0Z" />
        </clipPath>
        <g fill="none" stroke="#231f20" strokeWidth="13" clipPath="url(#stack-orbit)">
          {[22, 48, 74, 100, 126, 152, 178].map((r) => (
            <circle key={r} cx="112" cy="196" r={r} />
          ))}
        </g>
        <circle cx="224" cy="98" r="25" fill="#f08a1d" />
      </>
    ),
    room: ["#1b1613", "#5b3a20", "#c9741c", "#ece4d3"],
    tune: { pace: 112, root: 40, steps: [0, 0, 5, 3], wave: "triangle" },
  },
  {
    title: "Borrowed Sun",
    artist: "Vesna Okoro",
    year: 1972,
    note: "Songs for the last week of summer, sung with the windows open.",
    seconds: 197,
    card: "#ff5b2e",
    print: "#3f0d1f",
    art: (
      <>
        <path d="M30 166a120 120 0 0 1 240 0Z" fill="#ffe3b8" />
        <path d="M66 166a84 84 0 0 1 168 0Z" fill="#ffb02e" />
        <path d="M30 178h240a120 120 0 0 1-240 0Z" fill="#3f0d1f" />
        <path d="M66 178h168a84 84 0 0 1-168 0Z" fill="#c4243b" />
      </>
    ),
    room: ["#3f0d1f", "#a62a22", "#ff7a2e", "#ffcf70"],
    tune: { pace: 88, root: 47, steps: [0, 5, 7, 5], wave: "triangle" },
  },
  {
    title: "Moth Hours",
    artist: "The Quiet Valets",
    year: 1986,
    note: "Everything here was played after midnight and under forty decibels.",
    seconds: 289,
    card: "#1d1a2b",
    print: "#e9c9f5",
    art: (
      <>
        {[1, -1].map((side) => (
          <g key={side} transform={`translate(150 0) scale(${side} 1)`}>
            <path d="M5 150C20 78 78 52 134 62C138 122 92 176 5 184Z" fill="#c98be0" />
            <path d="M5 190C60 186 104 206 96 268C50 280 10 246 5 212Z" fill="#7d4fb0" />
            <circle cx="82" cy="112" r="20" fill="#1d1a2b" />
            <circle cx="82" cy="112" r="9" fill="#f5e6a8" />
          </g>
        ))}
        <rect x="143" y="126" width="14" height="124" rx="7" fill="#f5e6a8" />
      </>
    ),
    room: ["#120f1f", "#432a6b", "#a565c4", "#f5e6a8"],
    tune: { pace: 72, root: 42, steps: [0, 3, 8, 7], wave: "sine" },
  },
  {
    title: "Cartwheel",
    artist: "Big Fennel",
    year: 1983,
    note: "A brass band that would not sit down, taped in a school gym.",
    seconds: 176,
    card: "#9adbc6",
    print: "#103f45",
    art: (
      <g transform="translate(150 170)">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path
            key={i}
            d="M0 0V-112A112 112 0 0 1 79.2-79.2Z"
            transform={`rotate(${i * 45})`}
            fill={["#e8344e", "#103f45", "#fff6e0", "#103f45"][i % 4]}
          />
        ))}
        <circle r="26" fill="#ffc83d" />
      </g>
    ),
    room: ["#06262b", "#0f5a5f", "#4fb89c", "#e8344e"],
    tune: { pace: 118, root: 46, steps: [0, 5, 0, 7], wave: "square" },
  },
];

export function Cover({ of, thumb }: { of: Sleeve; thumb?: string }) {
  return (
    <svg className={thumb} viewBox="0 0 300 300" aria-hidden="true">
      <rect width="300" height="300" fill={of.card} />
      {of.art}
      {!thumb && (
        <g fill={of.print} fontSize="13.5" fontWeight="650">
          <text x="16" y="27">
            {of.artist}
          </text>
          <text x="284" y="27" textAnchor="end">
            {of.title}
          </text>
        </g>
      )}
    </svg>
  );
}
