/** Prices are in pence. `days` counts open days after the day you bring it in. */
export type Piece = {
  id: string;
  name: string;
  many: string;
  care: string;
  price: number;
  days: number;
  /** Next open day for half again. Some things cannot be hurried. */
  express: boolean;
};

export const PIECES: Piece[] = [
  {
    id: "shirt",
    name: "Shirt",
    many: "Shirts",
    care: "Washed, pressed, on a hanger",
    price: 300,
    days: 3,
    express: true,
  },
  {
    id: "suit",
    name: "Suit",
    many: "Suits",
    care: "Jacket and trousers",
    price: 1600,
    days: 3,
    express: true,
  },
  {
    id: "dress",
    name: "Day dress",
    many: "Day dresses",
    care: "Cotton, wool or viscose",
    price: 1200,
    days: 3,
    express: true,
  },
  {
    id: "trousers",
    name: "Trousers",
    many: "Trousers",
    care: "With or without a crease, just say",
    price: 700,
    days: 3,
    express: true,
  },
  {
    id: "coat",
    name: "Winter coat",
    many: "Winter coats",
    care: "Wool and wool blends",
    price: 1800,
    days: 3,
    express: true,
  },
  {
    id: "jumper",
    name: "Jumper",
    many: "Jumpers",
    care: "Dried flat, bobbles taken off",
    price: 600,
    days: 3,
    express: true,
  },
  {
    id: "tie",
    name: "Tie",
    many: "Ties",
    care: "Cleaned by hand",
    price: 500,
    days: 3,
    express: true,
  },
  {
    id: "skirt",
    name: "Pleated skirt",
    many: "Pleated skirts",
    care: "Every pleat set again",
    price: 900,
    days: 3,
    express: true,
  },
  {
    id: "duvet",
    name: "Duvet",
    many: "Duvets",
    care: "Any size, down or synthetic",
    price: 2600,
    days: 5,
    express: false,
  },
  {
    id: "waistcoat",
    name: "Waistcoat",
    many: "Waistcoats",
    care: "Buttons covered first",
    price: 600,
    days: 3,
    express: true,
  },
  {
    id: "evening",
    name: "Evening dress",
    many: "Evening dresses",
    care: "Silk, lace or beads, by hand",
    price: 2800,
    days: 5,
    express: false,
  },
  {
    id: "curtain",
    name: "Curtain",
    many: "Curtains",
    care: "Per panel, lined or not",
    price: 1400,
    days: 5,
    express: false,
  },
];

/** Ironing only: you wash it, we press it. */
export const IRONING = [
  { name: "Shirt", care: "Washed at home", price: 200 },
  { name: "Trousers", care: "Washed at home", price: 300 },
  { name: "Bed set", care: "Sheet, cover, two pillowcases", price: 800 },
  { name: "Mixed bag, per kilo", care: "Folded or on hangers", price: 400 },
];
export const IRONING_DAYS = 2;

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export const SUNDAY = 6;

export const short = (day: number) => DAYS[day].slice(0, 3);
export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const half = (pence: number) => Math.round(pence / 2);

/** Every day from the one you come in to the one it is ready. Sunday is passed over, not counted. */
export function trail(from: number, openDays: number) {
  const days = [from];
  let left = openDays;
  while (left > 0) {
    const next = (days[days.length - 1] + 1) % 7;
    days.push(next);
    if (next !== SUNDAY) left -= 1;
  }
  return days;
}

export type Counts = Record<string, number>;

export function sum(counts: Counts, day: number, express: boolean) {
  const lines = PIECES.filter((piece) => counts[piece.id] > 0).map((piece) => ({
    piece,
    count: counts[piece.id],
    amount: counts[piece.id] * piece.price,
  }));
  const hurried = express ? lines.filter((line) => line.piece.express) : [];
  const slow = lines.filter((line) => !line.piece.express);
  const extra = hurried.reduce((total, line) => total + line.count * half(line.piece.price), 0);
  const wait = Math.max(
    0,
    ...lines.map((line) => (express && line.piece.express ? 1 : line.piece.days)),
  );
  const days = trail(day, wait);
  return {
    lines,
    slow,
    extra,
    days,
    pieces: lines.reduce((total, line) => total + line.count, 0),
    total: lines.reduce((total, line) => total + line.amount, 0) + extra,
    ready: days[days.length - 1],
  };
}

/** The van collects in the evening, so your things count as brought in on the next open day. */
export const ROUND = [
  "Old Harbour",
  "Millfields",
  "Castle Hill",
  "Station Side",
  "Northgate",
  "Weir End",
].map((district, collect) => {
  const path = trail(collect, 1);
  const back = trail(path[path.length - 1], 3);
  return { district, collect, back: back[back.length - 1] };
});

export const HELD_NUMBER = "2318";
export const SAMPLE_NUMBER = "1064";
