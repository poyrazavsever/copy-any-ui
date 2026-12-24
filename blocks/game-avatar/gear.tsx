import type { ReactNode } from "react";
import { Form, leaf, limb, Mirror, r1 } from "./shapes";

/*
 * Everything the keeper can wear. Drawings share the hero's coordinates, so a thing looks the same in its slot,
 * in the air and on the hero. Hats hang from the crown of the head, lamps from the hook of the staff.
 */

export type Slot = "hat" | "coat" | "lamp" | "boots" | "friend";
export type Stat = "glow" | "warmth" | "hush" | "pace";
export type Tone = { name: string; main: string; deep: string; trim: string };
export type Item = {
  id: string;
  name: string;
  note: string;
  gives: Partial<Record<Stat, number>>;
  tones: [Tone, Tone];
};
export type Wear = { id: string; tone: 0 | 1 };
export type Look = Record<Slot, Wear>;

const tone = (name: string, main: string, deep: string, trim: string): Tone => ({
  name,
  main,
  deep,
  trim,
});

export const items: Record<Slot, Item[]> = {
  hat: [
    {
      id: "acorn",
      name: "Acorn cap",
      note: "Found under the oldest oak.",
      gives: { hush: 8, warmth: 4 },
      tones: [
        tone("Chestnut", "#a8653a", "#6d3a22", "#7fa05a"),
        tone("Moss", "#7b8f52", "#4a5c33", "#d99a4a"),
      ],
    },
    {
      id: "crooked",
      name: "Crooked hat",
      note: "It bent in the rain and stayed.",
      gives: { glow: 6, hush: 6 },
      tones: [
        tone("Plum", "#6d4a86", "#47305c", "#f0b45a"),
        tone("Pine", "#3d7a70", "#24514d", "#f08a5c"),
      ],
    },
    {
      id: "toadstool",
      name: "Toadstool",
      note: "Snails ask it for directions.",
      gives: { hush: 14, pace: -2 },
      tones: [
        tone("Scarlet", "#d9473a", "#93262c", "#fbeed2"),
        tone("Blue milk", "#5a8fc4", "#335d90", "#f7efd9"),
      ],
    },
    {
      id: "bobble",
      name: "Bobble hat",
      note: "Knitted by the ferry warden.",
      gives: { warmth: 14 },
      tones: [
        tone("Mustard", "#e5a93c", "#a56a22", "#fbefd4"),
        tone("Rose", "#d97a86", "#95475a", "#fdeee4"),
      ],
    },
  ],
  coat: [
    {
      id: "duffel",
      name: "Duffel coat",
      note: "Six pockets, four with holes.",
      gives: { warmth: 18, pace: -2 },
      tones: [
        tone("Night blue", "#3f6596", "#26416a", "#f1c27a"),
        tone("Brick", "#b5523f", "#7a2f2c", "#f3d19a"),
      ],
    },
    {
      id: "leaves",
      name: "Leaf cape",
      note: "Stand still and you are a bush.",
      gives: { hush: 18, warmth: 6 },
      tones: [
        tone("Summer", "#6d9c4e", "#3d6a3c", "#a9c766"),
        tone("October", "#d58236", "#96481f", "#f0b64e"),
      ],
    },
    {
      id: "quilt",
      name: "Quilted jacket",
      note: "Warm as a loaf, rustles a little.",
      gives: { warmth: 24, hush: -4 },
      tones: [
        tone("Butter", "#edb948", "#b27a26", "#5c3b2a"),
        tone("Lagoon", "#3f9d98", "#256663", "#f6e3b4"),
      ],
    },
    {
      id: "poncho",
      name: "Striped poncho",
      note: "Doubles as a picnic blanket.",
      gives: { pace: 10, warmth: 10 },
      tones: [
        tone("Berry", "#b8466a", "#772944", "#f6d9a8"),
        tone("Fjord", "#4f7fb0", "#2f527d", "#f7e6c4"),
      ],
    },
  ],
  lamp: [
    {
      id: "storm",
      name: "Storm lantern",
      note: "Has not gone out since spring.",
      gives: { glow: 26 },
      tones: [
        tone("Amber", "#ffb648", "#4a3a34", "#fff0b8"),
        tone("Ember", "#ff7d4d", "#3b3f4e", "#ffd9a8"),
      ],
    },
    {
      id: "moon",
      name: "Paper moon",
      note: "Folded from an old map.",
      gives: { glow: 18, hush: 6 },
      tones: [
        tone("Ivory", "#ffdf9c", "#7b5236", "#fff6da"),
        tone("Frost", "#a5dcff", "#3f5872", "#eefaff"),
      ],
    },
    {
      id: "jar",
      name: "Firefly jar",
      note: "They may leave when they like.",
      gives: { glow: 14, pace: 8 },
      tones: [
        tone("Lime", "#cdee62", "#8a5a38", "#f8ffc4"),
        tone("Mint", "#74ecc0", "#8a5a38", "#dcfff0"),
      ],
    },
    {
      id: "bell",
      name: "Bellflower",
      note: "Hums when the fog comes in.",
      gives: { glow: 12, hush: 12 },
      tones: [
        tone("Pink", "#ff9db4", "#4f7a48", "#ffe3d6"),
        tone("Violet", "#b9a2ff", "#4f7a48", "#efe6ff"),
      ],
    },
  ],
  boots: [
    {
      id: "wellies",
      name: "Puddle wellies",
      note: "Tested in every puddle so far.",
      gives: { pace: 6, warmth: 6 },
      tones: [
        tone("Yolk", "#f0b732", "#ad7418", "#fff0bf"),
        tone("Tomato", "#dc5441", "#92302c", "#ffdcc4"),
      ],
    },
    {
      id: "slippers",
      name: "Moss slippers",
      note: "Water once a week.",
      gives: { hush: 14, warmth: 4 },
      tones: [
        tone("Moss", "#7fa353", "#486b36", "#b8cf7c"),
        tone("Lichen", "#8fb3a4", "#547a70", "#d2e5cc"),
      ],
    },
    {
      id: "trail",
      name: "Trail boots",
      note: "They know the way home.",
      gives: { pace: 18 },
      tones: [
        tone("Leather", "#a0623c", "#653822", "#f0bd62"),
        tone("Slate", "#64748f", "#3c475f", "#f08a5c"),
      ],
    },
    {
      id: "clogs",
      name: "Wooden clogs",
      note: "Everyone hears you coming.",
      gives: { pace: 10, warmth: 8, hush: -6 },
      tones: [
        tone("Birch", "#dcae74", "#97663a", "#d9534a"),
        tone("Painted", "#4f8fa8", "#2f5c72", "#f2c357"),
      ],
    },
  ],
  friend: [
    {
      id: "moth",
      name: "Moth",
      note: "Only here for the lamp.",
      gives: { glow: 8 },
      tones: [
        tone("Oat", "#ecd6ae", "#b08a5c", "#d9764a"),
        tone("Dusk", "#b9b3e0", "#756eac", "#f2b2a0"),
      ],
    },
    {
      id: "owlet",
      name: "Owlet",
      note: "Up far past its bedtime.",
      gives: { hush: 10 },
      tones: [
        tone("Bark", "#a97c56", "#6c4a34", "#f7e4c2"),
        tone("Snow", "#dfe6ea", "#9aabb8", "#ffffff"),
      ],
    },
    {
      id: "wisp",
      name: "Wisp",
      note: "Warm, polite, slightly see-through.",
      gives: { warmth: 8, glow: 4 },
      tones: [
        tone("Marsh", "#8df0cf", "#36a58c", "#effff6"),
        tone("Hearth", "#ffc074", "#e07a3c", "#fff4d4"),
      ],
    },
    {
      id: "bat",
      name: "Bat",
      note: "Reads the map upside down.",
      gives: { pace: 10 },
      tones: [
        tone("Dusk", "#74659c", "#463c68", "#f0a99a"),
        tone("Cinder", "#7a6660", "#483a38", "#f3b48c"),
      ],
    },
  ],
};

export const find = (slot: Slot, id: string) => items[slot].find((i) => i.id === id) as Item;

/** The part of the drawing a slot shows, as [x, y, width, height] in hero units. */
export const frames: Record<Slot, [number, number, number, number]> = {
  hat: [-162, -196, 324, 252],
  coat: [180, 392, 320, 290],
  lamp: [-74, -22, 148, 168],
  boots: [-100, -46, 200, 140],
  friend: [-84, -74, 168, 148],
};

type Draw = { id: string; t: Tone };

/* ---------- hats: origin at the crown ---------- */

function Acorn({ t }: { t: Tone }) {
  const scales: ReactNode[] = [];
  for (let row = 0; row < 5; row++) {
    const y = -92 + row * 20;
    const half = 112 * Math.sqrt(1 - ((y + 6) / 112) ** 2);
    const n = Math.max(3, Math.round(half / 13));
    const w = (half * 2) / n;
    for (let i = 0; i < n; i++) {
      const x = -half + i * w;
      const sag = 9 * (1 - ((x + w / 2) / 118) ** 2);
      scales.push(
        <path key={`${row}-${i}`} d={`M${r1(x)} ${r1(y + sag)}q${r1(w / 2)} 19 ${r1(w)} 0`} />,
      );
    }
  }
  return (
    <>
      <Form d={limb([2, -104], [0, -128], [10, -146], [30, -154], 20, 13)} fill={t.deep} />
      <Form d={leaf(16, -132, -62, 62, 34)} fill={t.trim} />
      <path
        d="M10 -130Q-14 -118 -34 -106"
        stroke={t.deep}
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />
      <Form
        d="M-112 0C-120 -64 -66 -114 0 -114C66 -114 120 -64 112 0C62 26 -62 26 -112 0Z"
        fill={t.main}
      />
      <g fill="none" stroke={t.deep} strokeWidth="3.4" strokeLinecap="round" opacity="0.62">
        {scales}
      </g>
      <Form
        d="M-118 -8C-64 16 64 16 118 -8C124 -2 122 12 114 17C62 40 -62 40 -114 17C-122 12 -124 -2 -118 -8Z"
        fill={t.deep}
        low={0.6}
      />
    </>
  );
}

function Crooked({ t }: { t: Tone }) {
  return (
    <>
      <Form
        d="M-154 -6C-120 -34 120 -34 154 -6C160 8 128 40 0 42C-128 40 -160 8 -154 -6Z"
        fill={t.deep}
      />
      <Form
        d="M-84 4C-72 -48 -62 -108 -20 -154C8 -186 52 -196 92 -168C96 -164 94 -158 88 -158C62 -160 46 -146 50 -122C56 -82 74 -40 84 4C44 24 -44 24 -84 4Z"
        fill={t.main}
      />
      <path
        d="M-40 -118C-20 -112 6 -118 24 -134M-26 -138C-8 -134 14 -142 30 -156"
        fill="none"
        stroke={t.deep}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
      />
      <Form d="M-79 -20C-38 0 38 0 78 -20L84 4C44 25 -44 25 -84 4Z" fill={t.trim} low={0.7} />
      <g transform="translate(-44 -2) rotate(-24)">
        <Form d="M0 6C-26 -26 -28 -68 -8 -104C18 -78 24 -30 0 6Z" fill="#f3ead2" />
        <path d="M0 8C-6 -30 -8 -66 -7 -92" stroke="#a98f74" strokeWidth="2.6" fill="none" />
        <path
          d="M-3 -34l-14 -12M-5 -54l-12 -11M-3 -30l13 -14M-5 -52l13 -14"
          stroke="#c9b294"
          strokeWidth="2"
          fill="none"
        />
      </g>
      <path
        d="M-146 2C-100 34 100 34 146 2"
        fill="none"
        stroke={t.main}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </>
  );
}

function Toadstool({ t }: { t: Tone }) {
  return (
    <>
      <Form
        d="M-122 -6C-60 -26 60 -26 122 -6C112 26 60 36 0 36C-60 36 -112 26 -122 -6Z"
        fill="#ead9b8"
      />
      <path
        d="M-98 6L-84 24M-70 2L-60 30M-38 0L-34 34M0 -2V36M38 0L34 34M70 2L60 30M98 6L84 24"
        stroke="#a98d6c"
        strokeWidth="3"
        opacity="0.6"
      />
      <Form
        d="M-152 0C-160 -86 -84 -146 0 -146C84 -146 160 -86 152 0C146 20 112 14 78 10C30 5 -30 5 -78 10C-112 14 -146 20 -152 0Z"
        fill={t.main}
      />
      <g fill={t.trim}>
        <ellipse cx="-28" cy="-92" rx="30" ry="23" transform="rotate(-14 -28 -92)" />
        <ellipse cx="58" cy="-104" rx="17" ry="12" transform="rotate(24 58 -104)" />
        <ellipse cx="94" cy="-46" rx="20" ry="26" transform="rotate(-18 94 -46)" />
        <ellipse cx="26" cy="-38" rx="23" ry="18" />
        <ellipse cx="-92" cy="-46" rx="17" ry="22" transform="rotate(18 -92 -46)" />
        <ellipse cx="-42" cy="-24" rx="11" ry="8" />
        <ellipse cx="130" cy="-8" rx="8" ry="11" />
      </g>
      <g fill={t.deep} opacity="0.2">
        <path d="M-54 -82C-46 -64 -10 -66 0 -86C-4 -62 -48 -58 -54 -82Z" />
        <path d="M4 -30C14 -14 40 -16 48 -32C44 -12 10 -8 4 -30Z" />
      </g>
      <path
        d="M-124 -62C-106 -102 -66 -126 -30 -131"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
        opacity="0.34"
      />
    </>
  );
}

function Bobble({ t }: { t: Tone }) {
  const tufts = [
    [0, -150, 26],
    [-22, -142, 19],
    [22, -142, 19],
    [-14, -166, 18],
    [15, -167, 18],
    [-30, -156, 13],
    [31, -155, 13],
    [0, -177, 13],
    [-20, -128, 14],
    [20, -128, 14],
  ];
  return (
    <>
      <Form
        d="M-108 0C-114 -72 -64 -126 0 -126C64 -126 114 -72 108 0C60 22 -60 22 -108 0Z"
        fill={t.main}
      />
      <g fill="none" stroke={t.deep} strokeWidth="3" opacity="0.4" strokeLinecap="round">
        <path d="M0 -122V14M-26 -118C-36 -80 -40 -40 -40 8M26 -118C36 -80 40 -40 40 8M-52 -106C-70 -70 -76 -40 -77 0M52 -106C70 -70 76 -40 77 0" />
      </g>
      <path
        d="M-103 -48L-82 -30L-60 -46L-38 -26L-19 -43L0 -24L19 -43L38 -26L60 -46L82 -30L103 -48"
        fill="none"
        stroke={t.trim}
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <Form
        d="M-118 -14C-64 10 64 10 118 -14C126 -4 124 18 114 26C60 48 -60 48 -114 26C-124 18 -126 -4 -118 -14Z"
        fill={t.trim}
      />
      <path
        d="M-100 1V26M-80 6V33M-60 10V37M-40 12V40M-20 14V41M0 14V42M20 14V41M40 12V40M60 10V37M80 6V33M100 1V26"
        stroke={t.deep}
        strokeWidth="2.6"
        opacity="0.3"
        strokeLinecap="round"
      />
      <g fill={t.trim}>
        {tufts.map(([x, y, r]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path
        d="M-28 -140q10 10 20 2M6 -132q12 6 20 -4M-14 -164q8 8 16 0M12 -160q8 4 14 -4"
        stroke={t.deep}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.35"
      />
      <Form d="M-42 -150A42 42 0 1 0 42 -150A42 42 0 1 0 -42 -150Z" fill="transparent" />
    </>
  );
}

export function Hat({ id, t }: Draw) {
  if (id === "acorn") return <Acorn t={t} />;
  if (id === "crooked") return <Crooked t={t} />;
  if (id === "toadstool") return <Toadstool t={t} />;
  return <Bobble t={t} />;
}

/* ---------- coats: hero coordinates, body and sleeves apart ---------- */

const body =
  "M288 418C264 426 253 448 249 480C242 540 230 592 218 636C262 662 418 662 462 636C450 592 438 540 431 480C427 448 416 426 392 418Z";

function Peg({ y, t }: { y: number; t: Tone }) {
  return (
    <g>
      <path d={`M306 ${y}Q340 ${y + 9} 374 ${y}`} stroke="#ead7b0" strokeWidth="4.5" fill="none" />
      <rect x="321" y={y - 2} width="38" height="13" rx="6.5" fill={t.trim} />
      <rect x="321" y={y + 5} width="38" height="6" rx="3" fill="#4d2a1a" opacity="0.28" />
    </g>
  );
}

export function CoatBody({ id, t }: Draw) {
  if (id === "duffel")
    return (
      <>
        <Form d={body} fill={t.main} />
        <path d="M344 434C348 510 350 580 350 653" stroke={t.deep} strokeWidth="4" fill="none" />
        <Form
          d="M242 566C262 572 284 574 304 573L302 612C300 620 244 618 236 606Z"
          fill={t.deep}
          low={0.4}
          side={0.15}
        />
        <Form
          d="M378 573C398 574 420 572 440 566L446 606C438 618 382 620 380 612Z"
          fill={t.deep}
          low={0.4}
          side={0.15}
        />
        <Peg y={486} t={t} />
        <Peg y={522} t={t} />
        <Peg y={558} t={t} />
        <path
          d="M221 628C264 652 416 652 459 628"
          stroke={t.deep}
          strokeWidth="3"
          strokeDasharray="8 7"
          fill="none"
          opacity="0.8"
        />
        <Form
          d="M262 424C250 446 276 474 340 478C404 474 430 446 418 424C400 412 280 412 262 424Z"
          fill={t.deep}
          side={1.2}
        />
        <path
          d="M276 446C300 462 380 462 404 446"
          stroke={t.main}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
      </>
    );
  if (id === "leaves") {
    const rows = [
      { y: 566, n: 9, half: 100, len: 92 },
      { y: 526, n: 8, half: 86, len: 88 },
      { y: 488, n: 7, half: 72, len: 82 },
      { y: 452, n: 6, half: 56, len: 74 },
    ];
    return (
      <>
        <Form d={body} fill={t.deep} />
        {rows.map((row, k) =>
          Array.from({ length: row.n }, (_, i) => {
            const f = row.n === 1 ? 0 : (i / (row.n - 1)) * 2 - 1;
            const x = 340 + f * row.half;
            const y = row.y - Math.abs(f) * 12;
            const a = 180 - f * 24;
            const rad = (a * Math.PI) / 180;
            return (
              <g key={r1(x)}>
                <Form
                  d={leaf(x, y, a, row.len, 46)}
                  fill={
                    (i + k) % 3 === 0
                      ? t.trim
                      : (i + k) % 3 === 1
                        ? t.main
                        : (mix[t.main] ?? t.main)
                  }
                />
                <path
                  d={`M${r1(x)} ${r1(y + 6)}L${r1(x + Math.sin(rad) * row.len * 0.82)} ${r1(y - Math.cos(rad) * row.len * 0.82)}`}
                  stroke={t.deep}
                  strokeWidth="2.2"
                  opacity="0.5"
                />
              </g>
            );
          }),
        )}
        <Form
          d="M270 428C262 446 284 466 340 468C396 466 418 446 410 428C390 414 290 414 270 428Z"
          fill={t.deep}
        />
        <circle cx="340" cy="466" r="13" fill="#f3c25c" />
        <circle cx="336" cy="462" r="4.5" fill="#fff4cf" />
      </>
    );
  }
  if (id === "quilt")
    return (
      <>
        <Form
          d="M246 560C236 582 232 604 238 616C268 640 412 640 442 616C448 604 444 582 434 560Z"
          fill={t.main}
        />
        <Form
          d="M248 512C236 530 234 556 242 570C272 594 408 594 438 570C446 556 444 530 432 512Z"
          fill={t.main}
        />
        <Form
          d="M256 466C244 482 240 508 247 522C276 545 404 545 433 522C440 508 436 482 424 466Z"
          fill={t.main}
        />
        <Form
          d="M286 420C262 428 250 456 254 476C280 498 400 498 426 476C430 456 418 428 394 420Z"
          fill={t.main}
        />
        <path d="M340 470V636" stroke={t.trim} strokeWidth="7" />
        <path d="M340 474V636" stroke="#fff" strokeWidth="2" strokeDasharray="3 5" opacity="0.6" />
        <rect x="334" y="486" width="12" height="22" rx="6" fill={t.trim} />
        <Form
          d="M266 420C254 444 274 470 340 474C406 470 426 444 414 420C396 408 284 408 266 420Z"
          fill={t.deep}
        />
        <path
          d="M274 440C300 458 380 458 406 440"
          stroke={t.main}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
      </>
    );
  return (
    <>
      <Form d={body} fill={t.deep} />
      <Form
        d="M290 420C262 428 238 476 206 566C202 578 210 584 220 588C262 606 300 624 340 640C380 624 418 606 460 588C470 584 478 578 474 566C442 476 418 428 390 420Z"
        fill={t.main}
      />
      <g fill="none" strokeLinecap="butt">
        <path
          d="M228 506C270 534 306 546 340 556C374 546 410 534 452 506"
          stroke={t.trim}
          strokeWidth="13"
        />
        <path
          d="M218 534C264 560 304 574 340 586C376 574 416 560 462 534"
          stroke={t.deep}
          strokeWidth="8"
        />
        <path
          d="M209 560C258 586 302 602 340 616C378 602 422 586 471 560"
          stroke={t.trim}
          strokeWidth="6"
        />
        <path
          d="M240 480C276 506 308 516 340 524C372 516 404 506 440 480"
          stroke={t.deep}
          strokeWidth="5"
        />
      </g>
      <path
        d="M214 584l-6 20M236 594l-5 20M258 603l-4 20M280 612l-3 20M302 622l-2 20M322 631l-1 20M340 638v20M358 631l1 20M378 622l2 20M400 612l3 20M422 603l4 20M444 594l5 20M466 584l6 20"
        stroke={t.trim}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Form
        d="M264 424C252 446 276 474 340 478C404 474 428 446 416 424C398 410 282 410 264 424Z"
        fill={t.trim}
      />
      <path
        d="M284 450l4 15M306 456l2 16M328 459l1 16M352 459l-1 16M374 456l-2 16M396 450l-4 15"
        stroke={t.deep}
        strokeWidth="3"
        opacity="0.35"
        strokeLinecap="round"
      />
    </>
  );
}

/** The free arm. It turns around the shoulder at 270, 452. */
export function SleeveFree({ id, t }: Draw) {
  if (id === "quilt")
    return (
      <>
        <Form
          d="M212 520C200 536 200 556 212 562C228 568 244 562 250 550C256 534 252 520 244 512Z"
          fill={t.main}
        />
        <Form
          d="M226 478C210 496 206 516 214 528C230 540 252 536 260 524C268 508 264 488 254 476Z"
          fill={t.main}
        />
        <Form
          d="M256 436C234 446 222 470 226 486C240 502 266 500 278 486C290 470 288 446 280 436Z"
          fill={t.main}
        />
        <Form d="M202 550C200 562 206 570 218 573C232 575 244 570 246 560Z" fill={t.deep} />
      </>
    );
  const wool = id === "leaves" || id === "poncho";
  const main = wool ? t.deep : t.main;
  return (
    <>
      <Form
        d="M270 434C240 442 212 496 202 548C199 566 238 576 246 560C262 532 284 496 290 462Z"
        fill={main}
      />
      <Form
        d="M202 540C198 552 198 562 206 567C218 574 236 574 244 568C250 562 250 554 249 548C234 554 214 550 202 540Z"
        fill={wool ? t.trim : t.deep}
      />
      {id === "leaves" && (
        <>
          <Form d={leaf(258, 440, 212, 74, 46)} fill={t.main} />
          <Form d={leaf(274, 432, 196, 66, 44)} fill={t.trim} />
        </>
      )}
      {id === "poncho" && (
        <Form
          d="M286 424C256 434 232 482 216 530C234 540 262 534 276 520C286 490 294 452 286 424Z"
          fill={t.main}
        />
      )}
      {id === "poncho" && (
        <path
          d="M232 494C246 504 264 506 284 502M222 518C240 526 262 526 278 516"
          stroke={t.trim}
          strokeWidth="7"
          fill="none"
        />
      )}
    </>
  );
}

/** The arm that holds the staff. */
export function SleeveStaff({ id, t }: Draw) {
  if (id === "quilt")
    return (
      <>
        <Form
          d="M486 484C502 476 522 480 528 492C532 506 528 522 516 528C500 530 484 522 480 508Z"
          fill={t.main}
        />
        <Form
          d="M438 462C458 450 484 460 494 476C500 498 494 518 478 526C456 530 434 516 430 496Z"
          fill={t.main}
        />
        <Form
          d="M400 436C424 428 444 442 454 464C456 488 446 506 428 510C404 506 392 486 392 464Z"
          fill={t.main}
        />
        <Form d="M516 482C528 480 536 488 537 502C537 516 532 526 522 528Z" fill={t.deep} />
      </>
    );
  const wool = id === "leaves" || id === "poncho";
  const main = wool ? t.deep : t.main;
  return (
    <>
      <Form
        d="M394 438C424 430 450 454 474 474C492 486 510 488 526 484C538 492 538 522 528 530C492 540 450 532 422 512C402 498 388 472 394 438Z"
        fill={main}
      />
      <Form
        d="M514 485C522 484 530 482 535 487C542 498 541 520 533 530C528 534 520 533 514 533C520 518 520 500 514 485Z"
        fill={wool ? t.trim : t.deep}
      />
      {id === "leaves" && (
        <>
          <Form d={leaf(420, 440, 142, 82, 46)} fill={t.main} />
          <Form d={leaf(406, 432, 162, 68, 44)} fill={t.trim} />
        </>
      )}
      {id === "poncho" && (
        <>
          <Form
            d="M394 424C424 432 456 474 484 508C474 528 446 536 424 526C404 498 388 456 394 424Z"
            fill={t.main}
          />
          <path
            d="M404 500C424 502 446 494 462 480M416 522C440 522 462 514 478 500"
            stroke={t.trim}
            strokeWidth="7"
            fill="none"
          />
        </>
      )}
    </>
  );
}

/** Only the leaf cape needs a second summer green; other coats fall back to their own colour. */
const mix: Record<string, string> = { "#6d9c4e": "#557f43", "#d58236": "#bd5f2b" };

/* ---------- boots: one left boot, ankle at 0, 0 ---------- */

export function Boot({ id, t }: Draw) {
  if (id === "wellies")
    return (
      <>
        <Form
          d="M-30 -30H28C30 8 32 32 35 50C36 64 24 70 -4 70C-38 70 -52 62 -50 46C-48 30 -32 20 -30 -30Z"
          fill={t.main}
        />
        <path
          d="M-50 52C-52 66 -38 74 -4 74C26 74 38 68 36 54C20 62 -28 64 -50 52Z"
          fill={t.deep}
        />
        <Form d="M-34 -36H32C35 -30 35 -22 32 -17H-34C-37 -22 -37 -30 -34 -36Z" fill={t.trim} />
        <path
          d="M-40 40C-36 30 -28 24 -22 10"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
      </>
    );
  if (id === "slippers")
    return (
      <>
        <Form
          d="M-28 -4C-30 14 -44 22 -52 38C-60 58 -48 72 -6 72C28 72 40 64 38 46C36 26 28 14 27 -4Z"
          fill={t.main}
        />
        <g fill={t.trim}>
          <circle cx="-34" cy="38" r="8" />
          <circle cx="-16" cy="30" r="10" />
          <circle cx="4" cy="38" r="8" />
          <circle cx="-22" cy="50" r="7" />
          <circle cx="20" cy="28" r="7" />
          <circle cx="22" cy="50" r="6" />
        </g>
        <g fill={t.deep}>
          <circle cx="-30" cy="-2" r="11" />
          <circle cx="-14" cy="3" r="12" />
          <circle cx="4" cy="4" r="12" />
          <circle cx="20" cy="1" r="12" />
          <circle cx="30" cy="-4" r="9" />
        </g>
        <path d="M-14 26C-16 12 -14 4 -10 -6" stroke={t.deep} strokeWidth="3" fill="none" />
        <circle cx="-9" cy="-10" r="6" fill="#fff1e4" />
        <circle cx="-9" cy="-10" r="2.5" fill="#f0b54a" />
      </>
    );
  if (id === "trail")
    return (
      <>
        <Form
          d="M-28 -26H27C29 6 32 30 36 46C38 62 24 68 -4 68C-40 68 -54 60 -52 44C-50 28 -32 18 -28 -26Z"
          fill={t.main}
        />
        <Form
          d="M-52 44C-48 32 -40 26 -32 24C-20 30 -14 44 -16 62C-40 62 -54 58 -52 44Z"
          fill={t.deep}
          top={0.6}
        />
        <path
          d="M-53 54C-54 68 -40 76 -4 76C28 76 40 70 38 54C20 64 -30 66 -53 54Z"
          fill="#3a2520"
        />
        <path d="M-40 72v4M-26 74v4M-10 75v4M8 75v4M24 72v4" stroke="#1f1413" strokeWidth="6" />
        <path
          d="M-20 -12L10 -4M10 -14L-18 0M-22 4L10 12M10 2L-22 18M-26 20L6 28"
          stroke={t.trim}
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <Form
          d="M-32 -38C-14 -46 14 -46 30 -38C33 -30 32 -22 28 -18C10 -24 -12 -24 -30 -18C-34 -24 -34 -32 -32 -38Z"
          fill="#f1e3c6"
        />
      </>
    );
  return (
    <>
      <Form d="M-24 -30H23L25 26H-26Z" fill="#f4ead2" />
      <path d="M-25 -18H24M-25 -2H25M-26 14H25" stroke={t.trim} strokeWidth="8" />
      <Form
        d="M-60 28C-58 20 -48 20 -40 24C-22 32 16 32 32 14C40 14 42 30 41 46C40 64 26 72 -6 72C-42 72 -58 60 -60 28Z"
        fill={t.main}
      />
      <path d="M-30 26C-14 34 12 32 27 20C20 12 -22 14 -30 26Z" fill={t.deep} />
      <path
        d="M-46 44C-36 54 -20 58 -4 58M10 56C22 54 30 48 34 40"
        stroke={t.deep}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      <circle cx="-30" cy="44" r="6" fill={t.trim} />
    </>
  );
}

export function BootPair({ id, t }: Draw) {
  return (
    <>
      <g transform="translate(-42 6)">
        <Boot id={id} t={t} />
      </g>
      <Mirror>
        <g transform="translate(-42 6)">
          <Boot id={id} t={t} />
        </g>
      </Mirror>
    </>
  );
}

/* ---------- lamps: origin at the hook ---------- */

export function Lamp({ id, t }: Draw) {
  if (id === "storm")
    return (
      <>
        <path d="M-26 34C-30 -4 30 -4 26 34" fill="none" stroke={t.deep} strokeWidth="5" />
        <Form d="M-10 14H10L14 28H-14Z" fill={t.deep} />
        <Form d="M-24 28H24C32 32 36 38 38 44H-38C-36 38 -32 32 -24 28Z" fill={t.deep} />
        <path d="M-30 44C-42 66 -42 88 -30 108H30C42 88 42 66 30 44Z" fill={t.main} opacity="0.5" />
        <path
          d="M-20 44C-28 66 -28 88 -20 108H20C28 88 28 66 20 44Z"
          fill={t.trim}
          opacity="0.55"
        />
        <path d="M0 54C16 72 18 84 14 94C10 104 -10 104 -14 94C-18 84 -10 74 0 54Z" fill={t.main} />
        <path d="M0 72C8 82 9 90 6 96C3 101 -3 101 -6 96C-9 90 -6 82 0 72Z" fill="#fffbe6" />
        <path
          d="M-32 46C-46 68 -46 88 -32 108M32 46C46 68 46 88 32 108M-40 77H40"
          fill="none"
          stroke={t.deep}
          strokeWidth="4"
        />
        <path
          d="M-28 58C-33 70 -33 84 -29 94"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
        <Form
          d="M-34 106H34C40 112 42 122 40 130C24 138 -24 138 -40 130C-42 122 -40 112 -34 106Z"
          fill={t.deep}
        />
      </>
    );
  if (id === "moon")
    return (
      <>
        <path d="M0 0V22" stroke={t.deep} strokeWidth="4" />
        <circle cx="0" cy="72" r="54" fill={t.main} />
        <circle cx="0" cy="76" r="40" fill={t.trim} opacity="0.75" />
        <circle cx="0" cy="80" r="22" fill="#fffdf2" opacity="0.8" />
        <g fill={t.deep} opacity="0.16">
          <circle cx="-24" cy="54" r="11" />
          <circle cx="20" cy="94" r="14" />
          <circle cx="28" cy="48" r="7" />
          <circle cx="-18" cy="98" r="6" />
        </g>
        <path
          d="M-44 41C-18 49 18 49 44 41M-53 62C-24 70 24 70 53 62M-53 84C-24 92 24 92 53 84M-43 105C-18 112 18 112 43 105"
          stroke={t.deep}
          strokeWidth="2"
          fill="none"
          opacity="0.38"
        />
        <Form d="M-17 17H17V26H-17Z" fill={t.deep} />
        <Form d="M-14 120H14V128H-14Z" fill={t.deep} />
        <path
          d="M0 128V144M-6 128V139M6 128V139"
          stroke={t.main}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </>
    );
  if (id === "jar")
    return (
      <>
        <path d="M-28 30C-30 -6 30 -6 28 30" fill="none" stroke="#e8d3a8" strokeWidth="4" />
        <Form d="M-30 20H30V38H-30Z" fill={t.deep} />
        <path
          d="M-32 38H32C44 48 46 58 46 70V114C46 128 38 134 26 134H-26C-38 134 -46 128 -46 114V70C-46 58 -44 48 -32 38Z"
          fill={t.main}
          opacity="0.34"
        />
        <path
          d="M-32 38H32C44 48 46 58 46 70V114C46 128 38 134 26 134H-26C-38 134 -46 128 -46 114V70C-46 58 -44 48 -32 38Z"
          fill="none"
          stroke="#f3ffe9"
          strokeWidth="3"
          opacity="0.7"
        />
        {[
          [-18, 66, 8],
          [16, 82, 10],
          [-14, 106, 9],
          [22, 114, 6],
          [6, 56, 6],
        ].map(([x, y, r]) => (
          <g key={`${x}${y}`}>
            <circle cx={x} cy={y} r={r * 2} fill={t.main} opacity="0.45" />
            <circle cx={x} cy={y} r={r * 0.72} fill={t.trim} />
          </g>
        ))}
        <path d="M-36 62V108" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
        <Form d={leaf(-6, 134, -40, 40, 18)} fill="#5e8a4a" />
      </>
    );
  return (
    <>
      <path
        d="M0 -2C-8 10 -2 18 0 28"
        stroke={t.deep}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <Form d={leaf(-2, 12, -104, 46, 20)} fill={t.deep} />
      <circle cx="0" cy="108" r="20" fill={t.main} opacity="0.6" />
      <circle cx="0" cy="118" r="10" fill="#fffbe8" />
      <Form
        d="M0 24C32 26 40 56 42 84C43 100 54 108 62 116C48 122 36 118 28 110C20 122 8 124 0 114C-8 124 -20 122 -28 110C-36 118 -48 122 -62 116C-54 108 -43 100 -42 84C-40 56 -32 26 0 24Z"
        fill={t.main}
        low={0.4}
      />
      <path
        d="M0 36V108M-20 44C-28 66 -28 90 -28 106M20 44C28 66 28 90 28 106"
        stroke={t.trim}
        strokeWidth="4"
        fill="none"
        opacity="0.7"
        strokeLinecap="round"
      />
      <Form d="M-22 34C-14 18 14 18 22 34C14 40 8 32 0 40C-8 32 -14 40 -22 34Z" fill={t.deep} />
      <path d="M0 112V128" stroke={t.trim} strokeWidth="4" />
      <circle cx="0" cy="130" r="6" fill="#fffbe8" />
    </>
  );
}

/* ---------- companions: origin at the belly ---------- */

function Eyes({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      {[-x, x].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={y} r={r} fill="#24141c" />
          <circle cx={cx - r * 0.3} cy={y - r * 0.36} r={r * 0.36} fill="#fff" />
        </g>
      ))}
    </>
  );
}

export function Friend({ id, t, wing = "" }: Draw & { wing?: string }) {
  if (id === "moth") {
    const half = (
      <g className={wing}>
        <Form
          d="M-6 14C-22 14 -46 24 -48 42C-46 58 -26 60 -14 46C-8 36 -4 26 -6 14Z"
          fill={t.deep}
        />
        <Form
          d="M-6 8C-14 -26 -46 -50 -74 -44C-82 -22 -70 14 -44 24C-26 28 -12 22 -6 8Z"
          fill={t.main}
        />
        <path
          d="M-70 -30C-64 -8 -52 8 -36 16"
          stroke={t.deep}
          strokeWidth="4"
          fill="none"
          opacity="0.6"
        />
        <circle cx="-46" cy="-14" r="10" fill={t.trim} />
        <circle cx="-46" cy="-14" r="4.5" fill="#33202a" />
      </g>
    );
    return (
      <>
        {half}
        <Mirror>{half}</Mirror>
        <path
          d="M-7 -22C-14 -40 -22 -50 -34 -56M7 -22C14 -40 22 -50 34 -56"
          stroke={t.deep}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <Form
          d="M0 -34C18 -34 26 -20 24 -4C22 20 14 44 0 52C-14 44 -22 20 -24 -4C-26 -20 -18 -34 0 -34Z"
          fill="#fff3da"
        />
        <path
          d="M-17 18Q0 27 17 18M-13 32Q0 40 13 32"
          stroke={t.deep}
          strokeWidth="4"
          fill="none"
          opacity="0.55"
          strokeLinecap="round"
        />
        <Eyes x={10} y={-12} r={6.5} />
        <path
          d="M-4 -3Q0 1 4 -3"
          stroke="#5a3428"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (id === "owlet") {
    const half = (
      <g className={wing}>
        <Form
          d="M-30 -6C-56 -14 -72 -2 -80 18C-70 20 -68 24 -66 32C-56 30 -52 34 -50 40C-38 38 -28 26 -26 12Z"
          fill={t.deep}
        />
      </g>
    );
    return (
      <>
        {half}
        <Mirror>{half}</Mirror>
        <path
          d="M-12 52v9M-18 60h12M12 52v9M6 60h12"
          stroke="#e79a3c"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Form
          d="M0 -44C14 -44 24 -48 38 -58C40 -44 44 -30 44 -4C46 34 26 56 0 56C-26 56 -46 34 -44 -4C-44 -30 -40 -44 -38 -58C-24 -48 -14 -44 0 -44Z"
          fill={t.main}
        />
        <path
          d="M0 6C22 6 30 22 26 36C20 50 10 54 0 54C-10 54 -20 50 -26 36C-30 22 -22 6 0 6Z"
          fill={t.trim}
        />
        <path
          d="M-12 24q6 7 12 0q6 7 12 0M-6 37q6 7 12 0"
          stroke={t.deep}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="-18" cy="-16" r="20" fill={t.trim} />
        <circle cx="18" cy="-16" r="20" fill={t.trim} />
        <Eyes x={17} y={-15} r={12} />
        <Form d="M-7 -6C-4 -10 4 -10 7 -6C6 2 3 7 0 10C-3 7 -6 2 -7 -6Z" fill="#f0a83e" />
      </>
    );
  }
  if (id === "wisp")
    return (
      <>
        <circle cx="0" cy="4" r="70" fill={t.main} opacity="0.16" />
        <circle cx="0" cy="8" r="52" fill={t.main} opacity="0.24" />
        <path
          d="M6 -66C12 -46 40 -32 42 4C44 26 36 40 30 52C24 44 18 44 12 56C6 48 -2 46 -8 58C-14 46 -20 46 -28 52C-38 40 -44 24 -42 4C-38 -28 -6 -34 6 -66Z"
          fill={t.main}
          opacity="0.92"
        />
        <path
          d="M4 -34C10 -20 28 -12 28 8C28 24 18 34 0 34C-18 34 -28 24 -28 8C-28 -12 -4 -16 4 -34Z"
          fill={t.trim}
          opacity="0.8"
        />
        <Eyes x={12} y={6} r={7} />
        <path
          d="M-5 18Q0 24 5 18"
          stroke={t.deep}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="46" cy="-34" r="6" fill={t.main} />
        <circle cx="-44" cy="-24" r="4" fill={t.main} />
      </>
    );
  const half = (
    <g className={wing}>
      <Form
        d="M-18 -4C-34 -34 -58 -42 -80 -34C-74 -20 -78 -6 -82 6C-70 4 -62 10 -58 22C-48 16 -38 20 -34 30C-24 26 -18 18 -16 12Z"
        fill={t.deep}
      />
      <path
        d="M-22 -4C-40 -16 -58 -22 -76 -32M-24 2C-40 0 -50 8 -58 20"
        stroke={t.main}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        opacity="0.8"
      />
    </g>
  );
  return (
    <>
      {half}
      <Mirror>{half}</Mirror>
      <Form d="M-26 -20C-38 -36 -40 -52 -36 -64C-20 -58 -8 -44 -4 -30Z" fill={t.main} />
      <Form d="M26 -20C38 -36 40 -52 36 -64C20 -58 8 -44 4 -30Z" fill={t.main} />
      <path
        d="M-24 -28C-31 -38 -32 -46 -30 -54C-22 -48 -14 -40 -12 -32ZM24 -28C31 -38 32 -46 30 -54C22 -48 14 -40 12 -32Z"
        fill={t.trim}
      />
      <Form
        d="M0 -38C24 -38 36 -20 34 2C32 28 18 46 0 46C-18 46 -32 28 -34 2C-36 -20 -24 -38 0 -38Z"
        fill={t.main}
      />
      <path
        d="M0 14C14 14 20 24 16 34C10 42 -10 42 -16 34C-20 24 -14 14 0 14Z"
        fill={t.trim}
        opacity="0.55"
      />
      <Eyes x={14} y={-9} r={9} />
      <path
        d="M-4 -1h8l-4 5zM-8 7Q0 13 8 7"
        stroke="#2b1a26"
        strokeWidth="2.4"
        fill="#2b1a26"
        strokeLinejoin="round"
        fillOpacity="0.9"
      />
      <path d="M3 9.500l3 5l2.500 -6z" fill="#fff" />
    </>
  );
}

/** One thing on its own, framed for a slot. */
export function Gear({
  slot,
  id,
  tone: k,
  className,
}: {
  slot: Slot;
  id: string;
  tone: 0 | 1;
  className?: string;
}) {
  const t = find(slot, id).tones[k];
  return (
    <svg viewBox={frames[slot].join(" ")} className={className} aria-hidden="true">
      {slot === "hat" && <Hat id={id} t={t} />}
      {slot === "lamp" && <Lamp id={id} t={t} />}
      {slot === "boots" && <BootPair id={id} t={t} />}
      {slot === "friend" && <Friend id={id} t={t} />}
      {slot === "coat" && (
        <>
          <SleeveFree id={id} t={t} />
          <Mirror x={340}>
            <SleeveFree id={id} t={t} />
          </Mirror>
          <CoatBody id={id} t={t} />
        </>
      )}
    </svg>
  );
}
