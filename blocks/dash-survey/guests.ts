import type { Guest } from "./data";

/* 212 answers from one fixed seed: the same table on every computer, and everything is counted from it. */

const SIZE = 212;

const seeded = (seed: number) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Picks an index; the weights say how often each one comes. */
const draw = (chance: number, weights: number[]) => {
  let left = chance * weights.reduce((a, b) => a + b, 0);
  const at = weights.findIndex((w) => {
    left -= w;
    return left < 0;
  });
  return at < 0 ? weights.length - 1 : at;
};

const make = (): Guest[] => {
  const next = seeded(4711);
  return Array.from({ length: SIZE }, (_, id) => {
    const weekend = next() < 0.45;
    // Hours 10 to 17: lunch on weekdays, cake in the afternoon at the weekend.
    const hour = draw(next(), weekend ? [3, 6, 8, 12, 19, 21, 13, 5] : [9, 17, 20, 14, 9, 8, 6, 3]);
    const full = weekend && hour >= 3 && hour <= 6;
    const company = draw(next(), weekend ? [9, 24, 27, 40] : [31, 27, 30, 12]);
    const table = draw(next(), full ? [26, 31, 20, 15, 8] : [3, 7, 14, 32, 44]);
    const w = [
      full ? 4 : 30, // calm
      26, // green
      22, // friendly
      full ? 38 : 4, // crowded
      table < 2 ? 22 : 7, // slow
      18, // pretty
      13, // expensive
      15, // sunny
    ];
    const first = draw(next(), w);
    const second = draw(
      next(),
      w.map((x, i) => (i === first ? 0 : x)),
    );
    const words = next() < 0.72 ? [first, second] : [first];
    const grumbles = words.filter((i) => i === 3 || i === 4 || i === 6).length;
    const back = next() < [0.9, 0.7, 0.4][grumbles] - (table === 0 ? 0.25 : 0) ? 0 : 1;
    return { id, weekend, back, table, words, hour, company };
  });
};

type Wish = Partial<Pick<Guest, "weekend" | "back" | "company">> & {
  text: string;
  word?: number;
  hard?: boolean;
};

const wishes: Wish[] = [
  { text: "More tables in the shade. We ate our soup in the full sun.", word: 7 },
  { text: "Please keep the gooseberry cake.", back: 0 },
  { text: "A second till at the weekend. The line went out to the coats.", weekend: true, word: 3 },
  { text: "Nothing. I read a whole book here in May.", company: 0, back: 0, word: 0 },
  { text: "A box with chalk or a few buckets, and ours would have sat longer.", company: 3 },
  { text: "Tell people at the door how long the soup takes.", word: 4 },
  { text: "Half portions for children at half the price.", company: 3, word: 6 },
  { text: "The wasps. I know you cannot help it.", back: 0 },
  { text: "We found no table and left after ten minutes.", hard: true, back: 1 },
  { text: "Open at nine. I would come before work.", weekend: false, company: 0 },
  { text: "Tea in a pot, not in a glass.", word: 6 },
  { text: "Somebody should carry the trays for people with a stick." },
  { text: "Signs for the plants. I asked three people for the name of the blue one.", word: 1 },
  { text: "Let us book a table for a birthday.", weekend: true, company: 2 },
  { text: "A bench along the wall for people who are alone.", company: 0 },
  { text: "Too loud next to the kitchen door, lovely under the pear tree.", word: 5 },
  { text: "You ran out of bread at one o'clock.", weekend: false, back: 1 },
  { text: "Oat milk without the extra charge.", word: 6 },
  { text: "A rail for the pram at the three steps.", company: 3 },
  { text: "The young man at the till was very kind. Tell him.", word: 2, back: 0 },
  { text: "Blankets for the evening, please.", company: 1 },
  { text: "Less music. The birds are enough.", word: 0 },
  { text: "More tables, or a list where I can write my name.", hard: true, weekend: true },
  { text: "I paid €4.80 for a small lemonade. That is a lot.", word: 6, back: 1 },
  { text: "Show on the website when it is full.", weekend: true, hard: true },
  { text: "Let the dog in as far as the gravel.", weekend: false },
];

/** Every wish goes to the first guest whose other answers fit it. */
const withWishes = (guests: Guest[]): Guest[] => {
  const text = new Map<number, string>();
  for (const wish of wishes) {
    const who = guests.find(
      (g) =>
        !text.has(g.id) &&
        g.id % 3 !== 1 &&
        (wish.weekend === undefined || g.weekend === wish.weekend) &&
        (wish.back === undefined || g.back === wish.back) &&
        (wish.company === undefined || g.company === wish.company) &&
        (wish.word === undefined || g.words.includes(wish.word)) &&
        (!wish.hard || g.table < 2),
    );
    if (who) text.set(who.id, wish.text);
  }
  return guests.map((g) => ({ ...g, text: text.get(g.id) }));
};

export const guests = withWishes(make());
