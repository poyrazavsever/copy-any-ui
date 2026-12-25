export type Record = {
  artist: [string, string];
  style: string;
  song: string;
  seconds: number;
  cover: string;
  /** The colour it is pressed in; white words lie on it. */
  vinyl: string;
  /** What the little synthesiser plays: beats a minute, key, chord steps and tone of the lead. */
  tune: { pace: number; root: number; steps: number[]; wave: OscillatorType };
};

export const crate: Record[] = [
  {
    artist: ["Mama", "Kelvin"],
    style: "Slow disco, warm tape, one loud cowbell",
    song: "Warm Fridge",
    seconds: 216,
    cover: "sleeve-fridge",
    vinyl: "#5a1a2b",
    tune: { pace: 104, root: 45, steps: [0, 5, 3, -2], wave: "triangle" },
  },
  {
    artist: ["Tall", "Wanda"],
    style: "Surf guitar, garage, spring reverb",
    song: "Long Legs",
    seconds: 248,
    cover: "sleeve-heron",
    vinyl: "#12453c",
    tune: { pace: 128, root: 40, steps: [0, 0, 5, 7], wave: "sawtooth" },
  },
  {
    artist: ["Pale", "Motel"],
    style: "Dream pop, drum machine, rain on a car roof",
    song: "Room Nine",
    seconds: 192,
    cover: "sleeve-door",
    vinyl: "#2b1a4d",
    tune: { pace: 84, root: 43, steps: [0, -4, 3, -2], wave: "sine" },
  },
  {
    artist: ["Ink", "Armada"],
    style: "Motorik, analogue synth, low tide",
    song: "Squid Radio",
    seconds: 221,
    cover: "sleeve-squid",
    vinyl: "#1c3158",
    tune: { pace: 118, root: 38, steps: [0, 0, 3, 0], wave: "square" },
  },
];

/** The four sleeves, 64 by 64. They are used small in the list and large as record labels. */
export function Sleeves() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="sleeve-fridge" viewBox="0 0 64 64">
        <path fill="#e9542f" d="M0 0h64v64H0z" />
        <path fill="#b93a1f" d="M0 51h64v13H0z" />
        <path fill="#ffd36b" d="M35 13 64 4v54l-29-7z" />
        <rect x="17" y="10" width="20" height="43" rx="3" fill="#f7eedd" />
        <path fill="#dccfb6" d="M17 25h20v1.6H17z" />
        <path fill="#fff3c9" d="M33 11h4v41h-4z" />
        <path stroke="#3a2520" strokeWidth="1.6" strokeLinecap="round" d="M20.5 17v4M20.5 30v8" />
        <path fill="#3a2520" d="M19 53h3v3h-3zM32 53h3v3h-3z" />
      </symbol>
      <symbol id="sleeve-heron" viewBox="0 0 64 64">
        <path fill="#bfd5bd" d="M0 0h64v64H0z" />
        <circle cx="47" cy="15" r="7.5" fill="#f3e4a5" />
        <path fill="#2f6a5c" d="M0 50h64v14H0z" />
        <path stroke="#7fae9b" strokeWidth="1.2" d="M6 55h15M36 58h20M42 53h12" />
        <path stroke="#22302d" strokeWidth="1.5" fill="none" d="M27 33v24M33 33l-1 12 2 12" />
        <path
          fill="#f6f2e8"
          d="M20 9c4-3 9 0 8 5-1 5-4 7-2 10 5-3 15-1 20 8-7 3-20 6-25 0-4-6 3-12 3-17 0-2-1-3-3-3z"
        />
        <path fill="#22302d" d="M34 26c5 0 10 2 12 6-5 1-10 0-12-6z" />
        <path fill="#e9882f" d="m21 9.5-14 3 14 .8z" />
        <circle cx="23" cy="10.5" r="1" fill="#22302d" />
      </symbol>
      <symbol id="sleeve-door" viewBox="0 0 64 64">
        <path fill="#1f2a55" d="M0 0h64v64H0z" />
        <path fill="#151d3d" d="M0 52h64v12H0z" />
        <path fill="#e7a7b8" d="m21 52 22 0 12 12H9z" opacity=".55" />
        <path fill="#f0b9c6" d="M19 11h26v41H19z" />
        <path fill="#c8395a" d="M22 14h20v38H22z" />
        <path
          fill="none"
          stroke="#ffe7c2"
          strokeWidth="2.2"
          strokeLinecap="round"
          d="M35 24.5a3.2 3.2 0 1 1 0-.1c0 4-.6 6.5-3.5 8.1"
        />
        <circle cx="39" cy="36" r="1.3" fill="#ffe7c2" />
        <circle cx="53" cy="12" r="2.2" fill="#ffe7c2" />
      </symbol>
      <symbol id="sleeve-squid" viewBox="0 0 64 64">
        <path fill="#f2c230" d="M0 0h64v64H0z" />
        <path
          fill="none"
          stroke="#17171c"
          strokeWidth="2.6"
          strokeLinecap="round"
          d="M25 36c-2 7-10 6-11 13s4 7 5 3M29 37c0 8-6 10-5 17M33 37c0 9 2 11 1 18M37 37c1 8 7 9 6 17M40 36c2 6 9 6 10 12s-4 7-5 3"
        />
        <path
          fill="#17171c"
          d="M32 4c8 8 11 14 14 17-3 1-5 1-6 1 2 6 3 11 1 15-3 4-15 4-18 0-2-4-1-9 1-15-1 0-3 0-6-1 3-3 6-9 14-17z"
        />
        <circle cx="28" cy="31" r="2.6" fill="#f7eedd" />
        <circle cx="37" cy="31" r="2.6" fill="#f7eedd" />
        <circle cx="28.6" cy="31.5" r="1.1" fill="#17171c" />
        <circle cx="37.6" cy="31.5" r="1.1" fill="#17171c" />
      </symbol>
    </svg>
  );
}
