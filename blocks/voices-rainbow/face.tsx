import s from "./voices-rainbow.module.css";

export type Look = {
  skin: 0 | 1 | 2 | 3 | 4;
  hair: "bun" | "crop" | "afro" | "curls" | "bob" | "hat" | "long" | "quiff" | "bald";
  tone: "sand" | "brown" | "black" | "ginger" | "grey" | "blue";
  wear: "teal" | "navy" | "mustard" | "green" | "plum" | "coral" | "blue";
  extra?: "glasses" | "beard";
};

const skins = [
  ["#fbd9c3", "#eeb497"],
  ["#f5c9a6", "#dfa17a"],
  ["#dca27a", "#bf7f56"],
  ["#b87a50", "#965b36"],
  ["#80502f", "#61391f"],
];
const tones = {
  sand: "#e3b768",
  brown: "#6b4129",
  black: "#2b2329",
  ginger: "#cf6a30",
  grey: "#c9c6cc",
  blue: "#4a6fc4",
};
const wears = {
  teal: "#23857d",
  navy: "#34406f",
  mustard: "#e0a01e",
  green: "#4d8f4a",
  plum: "#84427c",
  coral: "#e0604b",
  blue: "#3f82cf",
};

/** Behind the head, then on top of it. The face is 60 wide around 100,86. */
const hairs: Record<Look["hair"], [string, string]> = {
  bun: [
    "M100 10a21 21 0 1 1 0 42 21 21 0 0 1 0-42ZM58 92c-6-40 14-60 42-60s48 20 42 60Z",
    "M64 86c0-14 6-22 18-26 10 6 34 6 40-2 9 6 14 14 14 28 6-32-8-52-36-52S58 54 64 86Z",
  ],
  crop: ["", "M63 84c-4-32 8-52 37-52s41 20 37 52c-3-10-5-15-6-22-16 2-46 2-62 0-1 7-3 12-6 22Z"],
  afro: [
    "M100 6c36 0 62 24 60 58-2 26-16 44-30 46H70c-14-2-28-20-30-46C38 30 64 6 100 6Z",
    "M65 80c1-14 8-22 18-23 12 4 24 4 34 0 10 1 17 9 18 23 5-22-6-40-35-40S60 58 65 80Z",
  ],
  curls: [
    "M100 20c12-10 30-4 34 8 14 2 20 18 14 28 8 10 4 26-6 30H58c-10-4-14-20-6-30-6-10 0-26 14-28 4-12 22-18 34-8Z",
    "M64 84c-2-8 0-16 6-20 4 4 12 4 16-2 6 6 14 6 18 0 6 6 14 6 18 0 2 6 8 6 10 4 4 4 6 10 4 18 8-30-4-50-36-50S56 54 64 84Z",
  ],
  bob: [
    "M100 26c34 0 50 24 48 58-1 18 0 30 4 38-12 6-24 6-30 2H78c-6 4-18 4-30-2 4-8 5-20 4-38-2-34 14-58 48-58Z",
    "M64 88c0-12 2-20 6-28 18 6 44 4 58-4 5 8 8 18 8 32 8-34-6-56-36-56S56 54 64 88Z",
  ],
  hat: ["", "M60 66c-4-30 12-48 40-48s44 18 40 48c-24-7-56-7-80 0Z"],
  long: [
    "M100 24c36 0 50 26 48 62-1 30 6 52 12 70-20 10-32 4-38-6H78c-6 10-18 16-38 6 6-18 13-40 12-70-2-36 12-62 48-62Z",
    "M64 90c0-18 10-32 32-42 14 14 30 18 40 42 8-36-8-60-36-60S56 54 64 90Z",
  ],
  quiff: [
    "",
    "M63 82c-5-28 0-42 14-46 10-18 46-20 58-2 8 10 6 28 2 48-3-10-4-14-6-20-20 4-44 2-60-4-4 8-6 14-8 24Z",
  ],
  bald: ["", "M62 90c-3-12-2-22 2-26 2 8 2 16 3 24ZM138 90c3-12 2-22-2-26-2 8-2 16-3 24Z"],
};

export function Face({ look }: { look: Look }) {
  const [skin, shade] = skins[look.skin];
  const tone = tones[look.tone];
  const wear = wears[look.wear];
  const [back, front] = hairs[look.hair];
  const ink = look.skin === 4 ? "#1f120b" : "#3a2420";
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      {back && <path fill={tone} d={back} />}
      <path fill={wear} d="M18 200c2-40 26-54 56-58h52c30 4 54 18 56 58Z" />
      <path fill={shade} d="M84 108h32v32c0 9-7 16-16 16s-16-7-16-16Z" />
      <path fill={skin} d="M86 122h28v18c0 8-6 14-14 14s-14-6-14-14Z" />
      <circle cx="64" cy="90" r="9" fill={shade} />
      <circle cx="136" cy="90" r="9" fill={shade} />
      <path
        fill={skin}
        d="M100 40c26 0 37 18 37 44 0 28-16 48-37 48S63 112 63 84c0-26 11-44 37-44Z"
      />
      <path
        fill={shade}
        opacity=".55"
        d="M73 104h.1m54 0h.1"
        stroke={shade}
        strokeWidth="13"
        strokeLinecap="round"
      />
      {look.extra === "beard" && (
        <path
          fill={tone}
          d="M63 86c2 8 5 13 11 15 8-6 44-6 52 0 6-2 9-7 11-15 2 32-14 53-37 53S61 118 63 86Zm24 25q13 11 26 0-13-7-26 0Z"
          fillRule="evenodd"
        />
      )}
      {front && <path fill={look.hair === "hat" ? wear : tone} d={front} />}
      {look.hair === "hat" && (
        <path
          fill={wear}
          stroke="#fff"
          strokeOpacity=".35"
          strokeWidth="3"
          d="M58 54h84a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H58a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5Z"
        />
      )}
      <g fill="none" stroke={ink} strokeLinecap="round" strokeWidth="3.500">
        <path className={s.eyes} strokeWidth="8" d="M85 87v2m30-2v2" />
        <path d="M79 76q6-4 11-1m20 0q5-3 11 1" />
        <path stroke={shade} d="M100 90q5 8-1 10" />
        <path className={s.smile} d="M89 112q11 9 22 0" />
        {look.extra === "glasses" && (
          <path d="M72 88a13 13 0 1 0 26 0 13 13 0 1 0-26 0Zm30 0a13 13 0 1 0 26 0 13 13 0 1 0-26 0Zm-4-1h4M72 86l-8-3m64 3 8-3" />
        )}
      </g>
    </svg>
  );
}
