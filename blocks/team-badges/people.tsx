import type { ReactNode } from "react";

export type Person = {
  id: string;
  name: string;
  role: string;
  about: string;
  facts: [string, string][];
  face: ReactNode;
};

const Eyes = ({ y = 92, gap = 17 }: { y?: number; gap?: number }) => (
  <g data-look="">
    {[-1, 1].map((k) => (
      <g key={k}>
        <ellipse cx={120 + k * gap} cy={y} rx="4.6" ry="6.4" fill="#22181a" />
        <circle cx={121.6 + k * gap} cy={y - 2.4} r="1.5" fill="#fff" />
      </g>
    ))}
  </g>
);

/** Soft light from the upper left, the same on every head. */
function Skin({
  id,
  light,
  base,
  deep,
}: {
  id: string;
  light: string;
  base: string;
  deep: string;
}) {
  return (
    <>
      <radialGradient id={`${id}-skin`} cx=".36" cy=".3" r=".82">
        <stop offset="0" stopColor={light} />
        <stop offset=".55" stopColor={base} />
        <stop offset="1" stopColor={deep} />
      </radialGradient>
      <linearGradient id={`${id}-neck`} x2="0" y2="1">
        <stop offset="0" stopColor={deep} />
        <stop offset="1" stopColor={base} />
      </linearGradient>
    </>
  );
}

function Ball({ id, light, deep }: { id: string; light: string; deep: string }) {
  return (
    <radialGradient id={id} cx=".34" cy=".24" r=".85">
      <stop offset="0" stopColor={light} />
      <stop offset="1" stopColor={deep} />
    </radialGradient>
  );
}

const curls = [
  [92, 34, 17],
  [118, 24, 18],
  [145, 31, 17],
  [70, 54, 17],
  [168, 52, 17],
  [58, 80, 17],
  [182, 78, 17],
  [54, 108, 17],
  [186, 106, 17],
  [57, 136, 16],
  [183, 134, 16],
  [70, 157, 14],
  [170, 156, 14],
  [82, 76, 15],
  [160, 80, 14],
  [77, 104, 14],
  [165, 110, 14],
  [80, 130, 13],
  [161, 134, 13],
];

const Mira = (
  <>
    <defs>
      <Skin id="mira" light="#ffe0cb" base="#f5b99a" deep="#d98a6b" />
      <Ball id="mira-hair" light="#ff9a55" deep="#b9391b" />
      <Ball id="mira-top" light="#55b295" deep="#14614f" />
    </defs>
    <rect width="240" height="200" fill="#ffdcca" />
    <path
      d="M120 22c42 0 62 34 62 80 0 30-4 56-20 60H78c-16-4-20-30-20-60 0-46 20-80 62-80Z"
      fill="#a83316"
    />
    {curls.map(([x, y, r]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="url(#mira-hair)" />
    ))}
    <path d="M44 204c2-32 26-44 50-47h52c24 3 48 15 50 47Z" fill="url(#mira-top)" />
    <path d="M100 128h40v32c-6 12-34 12-40 0Z" fill="url(#mira-neck)" />
    <rect x="93" y="147" width="54" height="22" rx="11" fill="#2b8a71" />
    <path
      d="M120 44c26 0 37 20 37 47 0 33-17 58-37 58s-37-25-37-58c0-27 11-47 37-47Z"
      fill="url(#mira-skin)"
    />
    <circle cx="95" cy="112" r="9" fill="#f08a72" opacity=".4" />
    <circle cx="145" cy="112" r="9" fill="#f08a72" opacity=".4" />
    <g fill="#c56d4b" opacity=".6">
      <circle cx="101" cy="105" r="1.4" />
      <circle cx="107" cy="109" r="1.4" />
      <circle cx="134" cy="109" r="1.4" />
      <circle cx="140" cy="105" r="1.4" />
    </g>
    <Eyes />
    <path
      d="M95 78q8-6 15-2M130 76q8-4 15 2"
      fill="none"
      stroke="#a63a1c"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M106 124q14 13 28 0"
      fill="none"
      stroke="#8e3a2c"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <ellipse cx="120" cy="107" rx="7" ry="8" fill="url(#mira-skin)" />
    {[
      [84, 62, 12],
      [97, 49, 13],
      [114, 43, 13],
      [132, 45, 13],
      [147, 53, 12],
      [157, 67, 10],
    ].map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill="url(#mira-hair)" />
    ))}
  </>
);

const Otis = (
  <>
    <defs>
      <Skin id="otis" light="#ffd9c4" base="#eda888" deep="#c97b5c" />
      <Ball id="otis-hat" light="#ffc64a" deep="#e07a12" />
      <Ball id="otis-beard" light="#fbf8f4" deep="#b9b3b6" />
      <Ball id="otis-top" light="#4d68b8" deep="#1c2c66" />
    </defs>
    <rect width="240" height="200" fill="#cfe2f6" />
    <path d="M30 204c4-34 32-46 60-49h60c28 3 56 15 60 49Z" fill="url(#otis-top)" />
    <path d="M97 128h46v30c-8 12-38 12-46 0Z" fill="url(#otis-neck)" />
    <circle cx="79" cy="98" r="11" fill="url(#otis-skin)" />
    <circle cx="161" cy="98" r="11" fill="url(#otis-skin)" />
    <path
      d="M120 34c28 0 40 22 40 52 0 34-16 64-40 64s-40-30-40-64c0-30 12-52 40-52Z"
      fill="url(#otis-skin)"
    />
    <path
      d="M80 96c1 9 8 14 16 14 9 0 14-4 24-4s15 4 24 4c8 0 15-5 16-14 6 40-8 76-40 76S74 136 80 96Z"
      fill="url(#otis-beard)"
    />
    <path d="M107 123q13 9 26 0-2 12-13 12t-13-12Z" fill="#7c3b36" />
    <path d="M120 112c-8-6-22-3-26 8 9 5 20 4 26-2 6 6 17 7 26 2-4-11-18-14-26-8Z" fill="#fffdfa" />
    <Eyes y={88} />
    <path
      d="M93 74q9-6 17-1M130 73q8-5 17 1"
      fill="none"
      stroke="#e9e4e2"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    <ellipse cx="120" cy="102" rx="10" ry="10.5" fill="url(#otis-skin)" />
    <path d="M78 60c-2-34 18-50 42-50s44 16 42 50Z" fill="url(#otis-hat)" />
    <rect x="72" y="50" width="96" height="21" rx="10.5" fill="#f09a24" />
    <path
      d="M88 51v19M104 51v19M120 51v19M136 51v19M152 51v19"
      stroke="#c96b0c"
      strokeWidth="2.5"
      opacity=".45"
    />
  </>
);

const Juno = (
  <>
    <defs>
      <Skin id="juno" light="#ffe6cf" base="#f0bd94" deep="#cb8a61" />
      <Ball id="juno-hair" light="#5b5570" deep="#17131f" />
      <Ball id="juno-top" light="#ff9fbd" deep="#d23a72" />
    </defs>
    <rect width="240" height="200" fill="#ded6fb" />
    <path
      d="M120 20c42 0 56 28 56 64 0 26 4 46 8 60-14 12-34 10-40 8H96c-6 2-26 4-40-8 4-14 8-34 8-60 0-36 14-64 56-64Z"
      fill="url(#juno-hair)"
    />
    <path d="M42 204c2-32 26-43 50-46h56c24 3 48 14 50 46Z" fill="url(#juno-top)" />
    <path d="M101 128h38v32c-6 11-32 11-38 0Z" fill="url(#juno-neck)" />
    <path d="M92 156q28 22 56 0l6 7q-34 27-68 0Z" fill="#f06a96" />
    <path
      d="M120 46c26 0 37 18 37 45 0 32-17 56-37 56s-37-24-37-56c0-27 11-45 37-45Z"
      fill="url(#juno-skin)"
    />
    <circle cx="93" cy="116" r="8" fill="#ee7f78" opacity=".38" />
    <circle cx="147" cy="116" r="8" fill="#ee7f78" opacity=".38" />
    <Eyes y={96} gap={18} />
    <g fill="#fff" fillOpacity=".25" stroke="#f3b20c" strokeWidth="4.5">
      <circle cx="101" cy="96" r="14.5" />
      <circle cx="139" cy="96" r="14.5" />
      <path d="M115.5 94q4.5-4 9 0" fill="none" />
    </g>
    <ellipse cx="120" cy="110" rx="6" ry="7" fill="url(#juno-skin)" />
    <path
      d="M112 128q9 6 17-2"
      fill="none"
      stroke="#8e3a2c"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M78 82c-2-38 16-50 42-50s44 12 42 50c-10-2-16-6-19-11-3 6-12 9-23 9s-20-3-23-9c-3 5-9 9-19 11Z"
      fill="url(#juno-hair)"
    />
  </>
);

const Abel = (
  <>
    <defs>
      <Skin id="abel" light="#b77b55" base="#8a5234" deep="#5b301c" />
      <Ball id="abel-hair" light="#4b3f3d" deep="#15100f" />
      <Ball id="abel-top" light="#fff" deep="#cfd3dc" />
    </defs>
    <rect width="240" height="200" fill="#cfeedd" />
    <path d="M34 204c4-34 30-46 58-49h56c28 3 54 15 58 49Z" fill="url(#abel-top)" />
    <path d="M100 126h40v34c-6 14-34 14-40 0Z" fill="url(#abel-neck)" />
    <path d="M98 148l22 24-20 16-16-32ZM142 148l-22 24 20 16 16-32Z" fill="#fff" />
    <path
      d="M98 148l22 24-20 16M142 148l-22 24 20 16"
      fill="none"
      stroke="#c3c8d3"
      strokeWidth="1.5"
    />
    <path d="M84 74C78 40 78 20 86 14c10-7 58-7 68 0 8 6 8 26 2 60Z" fill="url(#abel-hair)" />
    <circle cx="81" cy="98" r="10.5" fill="url(#abel-skin)" />
    <circle cx="159" cy="98" r="10.5" fill="url(#abel-skin)" />
    <path
      d="M120 46c27 0 38 14 38 44 0 35-16 60-38 60S82 125 82 90c0-30 11-44 38-44Z"
      fill="url(#abel-skin)"
    />
    <path
      d="M82 84c-1-26 8-42 38-42s39 16 38 42c-5-14-9-20-14-22H96c-5 2-9 8-14 22Z"
      fill="#1b1413"
    />
    <Eyes y={94} />
    <path
      d="M94 80q8-5 16-2M130 78q8-3 16 2"
      fill="none"
      stroke="#1b1413"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <path
      d="M104 130q16 15 32 0-3 4-16 4t-16-4Z"
      fill="#fff"
      stroke="#3b1c12"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M120 118c-7-4-19-2-24 7 9 1 17 1 24-2 7 3 15 3 24 2-5-9-17-11-24-7Z" fill="#1b1413" />
    <ellipse cx="120" cy="109" rx="9" ry="9.5" fill="url(#abel-skin)" />
  </>
);

export const people: Person[] = [
  {
    id: "mira",
    name: "Mira Lund",
    role: "Signs and type",
    about: "Draws letters you can read from a moving tram.",
    facts: [
      ["Ask about", "Arrows"],
      ["In on", "Monday to Thursday"],
    ],
    face: Mira,
  },
  {
    id: "otis",
    name: "Otis Falk",
    role: "Workshop",
    about: "Builds the signs, then climbs up and hangs them.",
    facts: [
      ["Ask about", "Screws, wind, ladders"],
      ["In on", "Every day before eight"],
    ],
    face: Otis,
  },
  {
    id: "juno",
    name: "Juno Reyes",
    role: "Maps",
    about: "Gets lost in your building first, so nobody else has to.",
    facts: [
      ["Ask about", "The way out"],
      ["In on", "Tuesday to Friday"],
    ],
    face: Juno,
  },
  {
    id: "abel",
    name: "Abel Osei",
    role: "Money and dates",
    about: "Tells you the price on day one and keeps it.",
    facts: [
      ["Ask about", "Any number at all"],
      ["In on", "Monday to Friday"],
    ],
    face: Abel,
  },
];
