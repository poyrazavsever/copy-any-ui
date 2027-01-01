export type Speaker = 0 | 1;
export type Word = {
  id: number;
  text: string;
  speaker: Speaker;
  turn: number;
  /** Seconds the word takes, and the silence after it. */
  length: number;
  gap: number;
  um: boolean;
  /** Last word of a sentence. */
  end: boolean;
};
export type Chapter = { id: string; word: number; title: string };

export const TITLE = "A garden beside the light";
export const firstNames: [string, string] = ["Joris", "Eilidh"];
/** Pauses longer than this are shown, and can be shortened to SHORT seconds. */
export const LONG = 0.9;
export const SHORT = 0.35;

/** Your own transcript goes here. A number in brackets is a pause in seconds. */
const talk: [Speaker, string][] = [
  [
    0,
    "You have kept the garden at the lighthouse for, um, eleven years now. (1.2) What did you find when you came?",
  ],
  [
    1,
    "Stones. (1.4) Stones and nettles, and a wall on three sides that somebody had built with great care. The wall was, uh, the best thing about it. Everything I grow, I grow because of that wall.",
  ],
  [0, "Because of the wind?"],
  [
    1,
    "Because of the salt. The wind you can get used to. But the spray comes over the rocks in winter, and, um, it burns the leaves. They turn brown on one side, always the same side. (1.6) You can read the weather of a whole month from a cabbage.",
  ],
  [0, "So what grows there?"],
  [
    1,
    "Kale. Kale does not care. Leeks, beetroot, potatoes. And thrift, of course, but, er, thrift was here before me. It grows out of the cracks and asks for nothing. I tried, um, I tried beans for four summers. Four. (1.1) The fifth summer I put up a net, and then we had beans.",
  ],
  [0, "I read that you carry the soil up from the shore."],
  [
    1,
    "Not the soil. The seaweed. After a storm it lies there in heaps, and I take, uh, maybe forty baskets before the winter. You spread it, you leave it, the rain washes the salt out. By spring it has gone and the earth is dark. (1.8) My neighbour says it smells. It does smell.",
  ],
  [0, "Um, let me just check that this is recording. Yes. (2.2) Sorry. Go on."],
  [1, "Where was I? (1.3) The smell. You stop noticing after a week or so."],
  [0, "And the light itself? Does it, um, does it do anything to the plants?"],
  [
    1,
    "People always ask that. No. It goes over our heads, it is made for ships. In the garden at night it is quite dark. But you see the moths, uh, turning in the beam, high up. I sit on the wall and watch them. That is not gardening, I know.",
  ],
  [0, "It sounds like the best part of it."],
  [
    1,
    "The best part is the first potato. (1.5) You push your hand into the ground and there is something there.",
  ],
];

const noise = (n: number) => {
  const x = Math.imul(n + 7, 0x9e3779b1);
  return (((x ^ (x >>> 13)) >>> 0) % 1000) / 1000;
};

export const words: Word[] = [];
talk.forEach(([speaker, line], turn) => {
  for (const text of line.split(" ")) {
    const last = words[words.length - 1];
    const pause = text.match(/^\(([\d.]+)\)$/);
    if (pause) {
      last.gap = Number(pause[1]);
      continue;
    }
    const plain = text.replace(/\W/g, "");
    const end = /[.?!]$/.test(text);
    words.push({
      id: words.length,
      text,
      speaker,
      turn,
      length: Math.round((0.13 + plain.length * 0.052 + noise(words.length) * 0.06) * 100) / 100,
      gap: end ? 0.5 : /,$/.test(text) ? 0.22 : 0.05,
      um: /^(um|uh|er)$/i.test(plain),
      end,
    });
  }
});
export const turns = talk.map(([speaker], turn) => ({
  speaker,
  turn,
  words: words.filter((w) => w.turn === turn),
}));
export const ums = words.filter((w) => w.um).map((w) => w.id);
export const longPauses = words.filter((w) => w.gap > LONG).map((w) => w.id);

const find = (turn: number) => words.find((w) => w.turn === turn)?.id ?? 0;
export const firstChapters: Chapter[] = [
  { id: "a", word: 0, title: "Stones and a wall" },
  { id: "b", word: find(4), title: "What grows in salt" },
  { id: "c", word: find(6), title: "Forty baskets" },
  { id: "d", word: find(10), title: "Moths in the beam" },
];
/** Cut already: the check of the recorder, and "The wind you can get used to." */
export const firstCut = [
  ...words.filter((w) => w.turn === 8),
  ...words.filter((w) => w.turn === 3).slice(4, 11),
].map((w) => w.id);

export type Cuts = { cut: Set<number>; short: Set<number> };
export const gapOf = (w: Word, { short }: Cuts) => (short.has(w.id) ? SHORT : w.gap);

/** When every word starts once the cuts are made, and how long the talk is then. */
export function timing(cuts: Cuts) {
  let t = 0;
  const start = words.map((w) => {
    const at = t;
    if (!cuts.cut.has(w.id)) t += w.length + gapOf(w, cuts);
    return at;
  });
  return { start, total: t };
}
export const full = timing({ cut: new Set(), short: new Set() });

export const clock = (t: number) => {
  const all = Math.round(t);
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`;
};

/** The edited talk as plain text, one line per turn with its time. */
export function asText(cuts: Cuts, names: string[], chapters: Chapter[]) {
  const { start } = timing(cuts);
  const lines = [TITLE, ""];
  for (const t of turns) {
    const kept = t.words.filter((w) => !cuts.cut.has(w.id));
    for (const c of chapters) {
      if (t.words.some((w) => w.id === c.word)) lines.push(`## ${c.title}`, "");
    }
    if (!kept.length) continue;
    lines.push(
      `[${clock(start[kept[0].id])}] ${names[t.speaker]}: ${kept.map((w) => w.text).join(" ")}`,
      "",
    );
  }
  return lines.join("\n");
}

/** Upright strokes of one word, x in seconds from its start, y around a middle line. */
export function strokes(w: Word) {
  const n = Math.max(2, Math.round(w.length / 0.13));
  let d = "";
  for (let i = 0; i < n; i++) {
    const swell = Math.sin(((i + 0.7) / (n + 0.4)) * Math.PI);
    const h = 2 + swell * (5 + noise(w.id * 31 + i) * 12) * (w.um ? 0.5 : 1);
    d += `M${(((i + 0.5) / n) * w.length).toFixed(2)} ${(20 - h).toFixed(1)}v${(h * 2).toFixed(1)}`;
  }
  return d;
}
