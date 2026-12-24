import s from "./bento-pastel.module.css";

/** Eight card fronts, drawn once and reused everywhere on the page. */
export const fronts = {
  cake: "Slice of cake",
  sun: "Sunrise",
  cherry: "Two cherries",
  fish: "Fish",
  moon: "Moon",
  daisy: "Daisy",
  snail: "Snail, for late cards",
  yay: "Yay",
} as const;
export type Front = keyof typeof fronts;

export const Card = ({ front }: { front: Front }) => (
  <svg viewBox="0 0 100 140" className={s.art} aria-hidden="true">
    <use href={`#bp-${front}`} />
  </svg>
);

const around = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);

export const Arts = () => (
  <svg className={s.defs} aria-hidden="true">
    <symbol id="bp-cake" viewBox="0 0 100 140">
      <path fill="#4a6fe0" d="M0 0h100v140H0z" />
      <ellipse cx="50" cy="108" rx="40" ry="8" fill="#2f4fb8" />
      <ellipse cx="50" cy="104" rx="40" ry="8" fill="#fff" />
      <path fill="#fff0d2" d="M20 66h60v34a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" />
      <path fill="#f0587f" d="M20 80h60v8H20z" />
      <path
        fill="#ff9dbd"
        d="M20 58a8 8 0 0 1 8-8h44a8 8 0 0 1 8 8v11a5 5 0 0 1-10 0v-1a5 5 0 0 0-10 0v7a5 5 0 0 1-10 0v-7a5 5 0 0 0-10 0v3a5 5 0 0 1-10 0v-3a5 5 0 0 0-10 0z"
      />
      <path fill="#ffd84d" d="M46.500 28h7v23h-7z" />
      <path fill="#fff" d="m46.500 36 7-5v5l-7 5zM46.500 46l7-5v5l-7 5z" />
      <path fill="#ff7a3c" d="M50 10c5 6 6 9 6 12a6 6 0 0 1-12 0c0-3 1-6 6-12z" />
      <path fill="#ffe27a" d="M50 18c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z" />
    </symbol>
    <symbol id="bp-sun" viewBox="0 0 100 140">
      <path fill="#ffd34a" d="M0 0h100v140H0z" />
      <g stroke="#f2602f" strokeWidth="7" strokeLinecap="round">
        {[-80, -54, -27, 0, 27, 54, 80].map((a) => (
          <path key={a} d="M50 52V36" transform={`rotate(${a} 50 104)`} />
        ))}
      </g>
      <circle cx="50" cy="104" r="37" fill="#f2602f" />
      <path fill="#2d7fb8" d="M0 106q12.500-9 25 0t25 0 25 0 25 0v34H0z" />
      <path fill="#1f5f92" d="M0 121q12.500-9 25 0t25 0 25 0 25 0v19H0z" />
      <g fill="#5c1a0a">
        <circle cx="38" cy="88" r="3.200" />
        <circle cx="62" cy="88" r="3.200" />
      </g>
      <path
        d="M43 93q7 7 14 0"
        fill="none"
        stroke="#5c1a0a"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </symbol>
    <symbol id="bp-cherry" viewBox="0 0 100 140">
      <path fill="#ffdfe6" d="M0 0h100v140H0z" />
      <path
        d="M33 88C36 62 46 42 64 28M69 94C70 66 68 46 64 28"
        fill="none"
        stroke="#2f6b3a"
        strokeWidth="4.500"
        strokeLinecap="round"
      />
      <path fill="#3f8f4c" d="M64 28C50 12 30 14 20 26c14 12 32 12 44 2z" />
      <path d="M64 28C50 24 36 22 27 25" fill="none" stroke="#2f6b3a" strokeWidth="2" />
      <circle cx="32" cy="101" r="19" fill="#d8223c" />
      <circle cx="69" cy="107" r="19" fill="#ee3a50" />
      <path
        d="M20 97a13 13 0 0 1 8-8M57 103a13 13 0 0 1 8-8"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </symbol>
    <symbol id="bp-fish" viewBox="0 0 100 140">
      <path fill="#178f86" d="M0 0h100v140H0z" />
      <path fill="#0f746d" d="M0 118q12.500-9 25 0t25 0 25 0 25 0v22H0z" />
      <path fill="#ff8a3c" d="M70 78 94 58c3 13 3 27 0 40z" />
      <path
        fill="#ff8a3c"
        d="M38 60c6-14 18-16 26-14 0 8-3 14-8 18zM44 98c4 8 10 11 18 11 0-7-3-11-8-15z"
      />
      <path fill="#ffb93f" d="M8 78c10-22 46-32 68 0-22 32-58 22-68 0z" />
      <path
        d="M40 60c7 11 7 25 0 36M54 61c6 10 6 24 0 34"
        fill="none"
        stroke="#fff3d6"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="25" cy="73" r="6" fill="#fff" />
      <circle cx="24" cy="73" r="3" fill="#0d3b38" />
      <g fill="none" stroke="#bdf0ea" strokeWidth="2.500">
        <circle cx="14" cy="46" r="5" />
        <circle cx="25" cy="30" r="3.500" />
        <circle cx="15" cy="17" r="6" />
      </g>
    </symbol>
    <symbol id="bp-moon" viewBox="0 0 100 140">
      <path fill="#252c63" d="M0 0h100v140H0z" />
      <path fill="#ffe08a" d="M62 28a44 44 0 1 0 22 66 38 38 0 0 1-22-66z" />
      <path
        d="M32 76q6 5 12 0M45 94q7 3 11-3"
        fill="none"
        stroke="#7a4a12"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="33" cy="88" r="5" fill="#f7a25a" />
      <g fill="#fff">
        <path d="m80 38 2.500 6.500L89 47l-6.500 2.500L80 56l-2.500-6.500L71 47l6.500-2.500z" />
        <path d="m18 16 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        <circle cx="86" cy="18" r="2" />
        <circle cx="14" cy="122" r="2" />
        <circle cx="90" cy="118" r="2.500" />
        <circle cx="68" cy="68" r="1.800" />
      </g>
    </symbol>
    <symbol id="bp-daisy" viewBox="0 0 100 140">
      <path fill="#a8d5a2" d="M0 0h100v140H0z" />
      <path d="M50 70v70" stroke="#226b3f" strokeWidth="6" />
      <path
        fill="#226b3f"
        d="M50 126c2-16 14-24 34-22-2 16-16 24-34 22zM50 114c-2-12-12-18-28-16 2 12 12 19 28 16z"
      />
      <g fill="#fff">
        {around(11).map((a) => (
          <ellipse key={a} cx="50" cy="31" rx="8" ry="19" transform={`rotate(${a} 50 58)`} />
        ))}
      </g>
      <circle cx="50" cy="58" r="14" fill="#ffc02e" />
      <g fill="#8a4b00">
        <circle cx="45" cy="56" r="2" />
        <circle cx="55" cy="56" r="2" />
      </g>
      <path
        d="M45 61q5 5 10 0"
        fill="none"
        stroke="#8a4b00"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </symbol>
    <symbol id="bp-snail" viewBox="0 0 100 140">
      <path fill="#f6e3c4" d="M0 0h100v140H0z" />
      <path fill="#d9a866" d="M0 106h100v34H0z" />
      <path
        d="M0 122h26M38 128h30M80 120h20"
        stroke="#c08d4a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        fill="#8d62cf"
        d="M8 106c6-8 14-10 26-10h34c4-8 2-20 4-28a9 9 0 0 1 18 0c0 14-2 38-14 38z"
      />
      <path d="m77 62-4-14M86 61l5-13" stroke="#8d62cf" strokeWidth="3.500" strokeLinecap="round" />
      <circle cx="73" cy="46" r="3.500" fill="#4a2a80" />
      <circle cx="91" cy="46" r="3.500" fill="#4a2a80" />
      <circle cx="42" cy="74" r="26" fill="#e8633a" />
      <path
        d="M42 74c0-5 8-5 8 2 0 9-16 10-17-2-1-15 25-18 27 1"
        fill="none"
        stroke="#ffd9a8"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g transform="rotate(-8 40 36)">
        <path
          fill="#fff"
          stroke="#3a2a18"
          strokeWidth="2.500"
          strokeLinejoin="round"
          d="M22 24h38v25H22z"
        />
        <path
          d="m22 24 19 14 19-14"
          fill="none"
          stroke="#3a2a18"
          strokeWidth="2.500"
          strokeLinejoin="round"
        />
      </g>
    </symbol>
    <symbol id="bp-yay" viewBox="0 0 100 140">
      <path fill="#e8315e" d="M0 0h100v140H0z" />
      <g stroke="#ffd34a" strokeWidth="5" strokeLinecap="round">
        <path d="M14 18v10M86 112v10M50 8v6" />
      </g>
      <circle cx="82" cy="22" r="6" fill="#8fd0ff" />
      <circle cx="16" cy="118" r="6" fill="#ffb3c9" />
      <g fill="#fff4dc" className={s.shout} textAnchor="middle">
        <text x="34" y="62" transform="rotate(-10 34 50)">
          Y
        </text>
        <text x="58" y="88" transform="rotate(7 58 76)">
          A
        </text>
        <text x="46" y="122" transform="rotate(-5 46 110)">
          Y
        </text>
      </g>
    </symbol>

    <mask id="bp-teeth" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="120">
      <path fill="#fff" d="M0 0h100v120H0z" />
      <path
        d="M0 0h100v120H0z"
        fill="none"
        stroke="#000"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="0 10"
      />
    </mask>
    <path id="bp-ring" d="M60 24a36 36 0 1 1 0 72 36 36 0 1 1 0-72" />
  </svg>
);

/** Die-cut stickers for the front of the card. */
export const stickers = ["star", "heart", "bloom", "bolt", "smile", "drop"] as const;
export type Sticker = (typeof stickers)[number];

const shapes: Record<Sticker, { d: string; fill: string }> = {
  star: {
    d: "m24 6 5.300 11.300 12.200 1.600-9 8.500 2.300 12.200L24 33.600l-10.800 6 2.300-12.200-9-8.500 12.200-1.600z",
    fill: "#ffc02e",
  },
  heart: {
    d: "M24 41C10 31 6 25 6 18a9.500 9.500 0 0 1 18-4.500A9.500 9.500 0 0 1 42 18c0 7-4 13-18 23z",
    fill: "#e8315e",
  },
  bloom: {
    d: "M24 15a8 8 0 1 1 8.500 7.500A8 8 0 1 1 29 34a8 8 0 1 1-10 0 8 8 0 1 1-3.500-11.500A8 8 0 1 1 24 15z",
    fill: "#8d62cf",
  },
  bolt: { d: "M28 5 10 27h11l-3 16 20-24H26z", fill: "#f2602f" },
  smile: { d: "M24 7a17 17 0 1 1 0 34 17 17 0 0 1 0-34z", fill: "#4a6fe0" },
  drop: { d: "M24 5c9 11 14 17 14 24a14 14 0 0 1-28 0c0-7 5-13 14-24z", fill: "#178f86" },
};

export const Cut = ({ kind }: { kind: Sticker }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d={shapes[kind].d} fill={shapes[kind].fill} className={s.cut} />
    {kind === "bloom" && <circle cx="24" cy="25" r="5" fill="#ffd34a" />}
    {kind === "smile" && (
      <path
        d="M18 20v1M30 20v1M16.500 28q7.500 7 15 0"
        fill="none"
        stroke="#fff"
        strokeWidth="3.200"
        strokeLinecap="round"
      />
    )}
  </svg>
);
