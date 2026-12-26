/*
 * The whole game without a single pixel: twenty-four cards, four rules, a rival that thinks one
 * round ahead. Everything here is plain data in, plain data out.
 */

export type Suit = "kite" | "bell" | "leaf" | "key";
export type Side = "you" | "rival";
export type Card = {
  /** Its place in the picture of the deck. */
  id: number;
  suit: Suit;
  number: number;
  cost: number;
  name: string;
  power?: string;
};

export const DECK = 12;
export const BUDGET = 24;
export const HAND = 4;
export const ROUNDS = 9;
export const BONUS = 3;

/** Each suit beats the one after it, and the last beats the first. */
export const suits: Suit[] = ["kite", "bell", "leaf", "key"];
export const beats = (a: Suit, b: Suit) => suits[(suits.indexOf(a) + 1) % 4] === b;

const plural: Record<Suit, string> = { kite: "kites", bell: "bells", leaf: "leaves", key: "keys" };
const plain = [
  { number: 1, cost: 0, word: "One" },
  { number: 3, cost: 1, word: "Three" },
  { number: 5, cost: 2, word: "Five" },
  { number: 7, cost: 4, word: "Seven" },
];
const courts: Record<Suit, { name: string; number: number; cost: number; power: string }[]> = {
  kite: [
    { name: "Heron", number: 6, cost: 3, power: "Takes the round when both come out equal." },
    { name: "Fox", number: 2, cost: 2, power: "Counts 6 more while you are behind." },
  ],
  bell: [
    { name: "Cat", number: 4, cost: 2, power: "Counts 3 more when you lay second." },
    { name: "Goat", number: 6, cost: 3, power: "Nobody gets the suit bonus this round." },
  ],
  leaf: [
    { name: "Snail", number: 2, cost: 2, power: "Counts 1 more for every round already played." },
    { name: "Hare", number: 4, cost: 2, power: "Counts 3 more in the first three rounds." },
  ],
  key: [
    { name: "Teapot", number: 3, cost: 2, power: "Your next card counts 3 more." },
    { name: "Lantern", number: 5, cost: 3, power: "You lay second in the next round." },
  ],
};

export const cards: Card[] = suits.flatMap((suit, s) => [
  ...plain.map((p, i) => ({
    id: s * 6 + i,
    suit,
    number: p.number,
    cost: p.cost,
    name: `${p.word} of ${plural[suit]}`,
  })),
  ...courts[suit].map((c, i) => ({ id: s * 6 + 4 + i, suit, ...c })),
]);
export const BACK = 24;

const find = (name: string) => cards.findIndex((c) => c.name === name);
const [HERON, FOX, CAT, GOAT, SNAIL, HARE, TEAPOT, LANTERN] = [
  "Heron",
  "Fox",
  "Cat",
  "Goat",
  "Snail",
  "Hare",
  "Teapot",
  "Lantern",
].map(find);

export const costOf = (deck: number[]) => deck.reduce((n, id) => n + cards[id].cost, 0);

/** Twelve cards for 24 each: the one you start with, and the one the computer plays. */
export const starter = [3, HERON, FOX, 8, CAT, GOAT, 13, SNAIL, HARE, 18, 19, TEAPOT];
const rivalDeck = [0, 2, FOX, 6, 9, CAT, 14, 15, HARE, 19, 20, LANTERN];

export type Game = {
  phase: "deal" | "you" | "rival" | "show" | "over";
  hand: Record<Side, number[]>;
  pile: Record<Side, number[]>;
  table: Record<Side, number | null>;
  lead: Side;
  /** Who took each round so far; null is a draw. */
  taken: (Side | null)[];
  /** The teapot was played last round. */
  warm: Record<Side, boolean>;
};

export const other = (s: Side): Side => (s === "you" ? "rival" : "you");
export const won = (g: Game, s: Side) => g.taken.filter((t) => t === s).length;

/** The opening on the page is always the same, a new game is shuffled. */
export const opening: Game = {
  phase: "you",
  hand: { you: [HARE, CAT, HERON, GOAT], rival: [15, CAT, LANTERN] },
  pile: { you: [TEAPOT, 3, 13, FOX, 19, SNAIL, 8, 18], rival: [HARE, 2, 19, 14, FOX, 20, 0, 6] },
  table: { you: null, rival: 9 },
  lead: "rival",
  taken: [],
  warm: { you: false, rival: false },
};

export function shuffle(list: number[], random: () => number) {
  const l = [...list];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/** Everything still in the piles; the next step deals. */
export const fresh = (deck: number[], random: () => number): Game => ({
  phase: "deal",
  hand: { you: [], rival: [] },
  pile: { you: shuffle(deck, random), rival: shuffle(rivalDeck, random) },
  table: { you: null, rival: null },
  lead: random() < 0.5 ? "you" : "rival",
  taken: [],
  warm: { you: false, rival: false },
});

export function deal(g: Game): Game {
  const next = { ...g, hand: { ...g.hand }, pile: { ...g.pile } };
  for (const s of ["you", "rival"] as const) {
    const need = Math.min(HAND - g.hand[s].length, g.pile[s].length);
    next.hand[s] = [...g.hand[s], ...g.pile[s].slice(0, need)];
    next.pile[s] = g.pile[s].slice(need);
  }
  return { ...next, phase: g.lead };
}

export type Count = { base: number; power: number; warm: number; suit: number; sum: number };

/** What a card is worth right now, lying against another one. */
export function count(g: Game, side: Side, id: number, against: number | null): Count {
  const played = g.taken.length;
  const card = cards[id];
  let power = 0;
  if (id === FOX && won(g, side) < won(g, other(side))) power = 6;
  if (id === CAT && g.lead !== side) power = 3;
  if (id === SNAIL) power = played;
  if (id === HARE && played < 3) power = 3;
  const warm = g.warm[side] ? 3 : 0;
  const open = against !== null && id !== GOAT && against !== GOAT;
  const suit = open && beats(card.suit, cards[against].suit) ? BONUS : 0;
  return { base: card.number, power, warm, suit, sum: card.number + power + warm + suit };
}

export function outcome(g: Game, you: number, rival: number): Side | null {
  const a = count(g, "you", you, rival).sum;
  const b = count(g, "rival", rival, you).sum;
  if (a !== b) return a > b ? "you" : "rival";
  if ((you === HERON) === (rival === HERON)) return null;
  return you === HERON ? "you" : "rival";
}

export function lay(g: Game, side: Side, id: number): Game {
  const table = { ...g.table, [side]: id };
  const hand = { ...g.hand, [side]: g.hand[side].filter((c) => c !== id) };
  return { ...g, table, hand, phase: table[other(side)] === null ? other(side) : "show" };
}

/** Clear the table, write down who took it, and say who lays next. */
export function clear(g: Game): Game {
  const { you, rival } = g.table;
  if (you === null || rival === null) return g;
  const winner = outcome(g, you, rival);
  const taken = [...g.taken, winner];
  let lead = winner ?? g.lead;
  if ((you === LANTERN) !== (rival === LANTERN)) lead = you === LANTERN ? "rival" : "you";
  const next: Game = {
    ...g,
    taken,
    lead,
    table: { you: null, rival: null },
    warm: { you: you === TEAPOT, rival: rival === TEAPOT },
  };
  const most = Math.ceil(ROUNDS / 2);
  const done = taken.length === ROUNDS || won(next, "you") >= most || won(next, "rival") >= most;
  return done ? { ...next, phase: "over" } : deal(next);
}

/** The computer: win with as little as possible, or give away the card it will miss least. */
export function think(g: Game): number {
  const mine = g.hand.rival;
  const worth = (id: number) => cards[id].cost + cards[id].number / 10;
  const cheap = [...mine].sort((a, b) => worth(a) - worth(b));
  const facing = g.table.you;
  if (facing !== null) return cheap.find((id) => outcome(g, facing, id) === "rival") ?? cheap[0];
  /* Laying first: strong enough to be a question, but not the best card in the hand. */
  const behind = won(g, "rival") < won(g, "you");
  const score = (id: number) => count(g, "rival", id, null).sum - worth(id) * (behind ? 0.4 : 0.9);
  return [...mine].sort((a, b) => score(b) - score(a))[id0(mine.length, behind)];
}
const id0 = (n: number, behind: boolean) => (n > 2 && !behind ? 1 : 0);

export const label = (id: number) =>
  `${cards[id].name}${cards[id].power ? ` of ${plural[cards[id].suit]}, ${cards[id].number}` : ""}`;
