/** All times are minutes since midnight. The demo clock stands still at 13:20. */
export const OPEN = 9 * 60;
export const CLOSE = 19 * 60;
export const NOW = 13 * 60 + 20;
export const STEP = 15;
/** The first slot that can still be given away. */
export const NEXT = Math.ceil(NOW / STEP) * STEP;

export type Kind = "cut" | "colour" | "style" | "break";
export type Status = "done" | "chair" | "booked";
export type Method = "card" | "cash";

export type Bowl = {
  title: string;
  parts: { name: string; amount: number; unit: "g" | "ml"; tone: string }[];
};

export type Visit = {
  id: string;
  stylist: number;
  start: number;
  length: number;
  name: string;
  service: string;
  kind: Kind;
  price: number;
  status: Status;
  note: string;
  bowls?: Bowl[];
  extras: string[];
  method: Method;
  here?: boolean;
};

export type Stylist = { name: string; from: number; to: number };

export const stylists: Stylist[] = [
  { name: "Anneke", from: OPEN, to: CLOSE },
  { name: "Bashir", from: OPEN, to: CLOSE },
  { name: "Carys", from: OPEN, to: 17 * 60 + 30 },
  { name: "Domenico", from: 11 * 60, to: CLOSE },
];

export const services = {
  dry: { name: "Dry cut", kind: "cut", length: 30, price: 28 },
  cut: { name: "Cut and finish", kind: "cut", length: 60, price: 48 },
  restyle: { name: "Restyle", kind: "cut", length: 75, price: 62 },
  blow: { name: "Blow-dry", kind: "style", length: 45, price: 30 },
  up: { name: "Hair up", kind: "style", length: 60, price: 55 },
  gloss: { name: "Toner and gloss", kind: "colour", length: 45, price: 36 },
  roots: { name: "Root colour", kind: "colour", length: 90, price: 68 },
  half: { name: "Half-head highlights", kind: "colour", length: 120, price: 96 },
  balayage: { name: "Balayage", kind: "colour", length: 150, price: 140 },
} as const satisfies Record<string, { name: string; kind: Kind; length: number; price: number }>;

export type ServiceId = keyof typeof services;

/** Colour needs a patch test two days ahead, so it is never sold to a walk-in. */
export const walkInServices: ServiceId[] = ["dry", "blow", "cut", "up"];

export const extras = [
  { id: "bond", name: "Bond treatment", price: 15 },
  { id: "shampoo", name: "Shampoo to take home", price: 14 },
];

const at = (clock: string) => {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
};

const visit = (
  id: string,
  stylist: number,
  clock: string,
  service: ServiceId,
  name: string,
  note: string,
  more: Partial<Visit> = {},
): Visit => {
  const { name: title, kind, length, price } = services[service];
  return {
    id,
    stylist,
    start: at(clock),
    length,
    name,
    service: title,
    kind,
    price,
    status: "booked",
    note,
    extras: [],
    method: "card",
    ...more,
  };
};

const lunch = (id: string, stylist: number, clock: string, status: Status): Visit => ({
  id,
  stylist,
  start: at(clock),
  length: 30,
  name: "Lunch",
  service: "",
  kind: "break",
  price: 0,
  status,
  note: "",
  extras: [],
  method: "card",
});

const done = (method: Method, bought: string[] = []): Partial<Visit> => ({
  status: "done",
  method,
  extras: bought,
});

const roots = (shade: string, tone: string, grams: number): Bowl[] => [
  {
    title: "Roots, 35 minutes",
    parts: [
      { name: shade, amount: grams, unit: "g", tone },
      { name: "6% developer", amount: grams, unit: "ml", tone: "#efe9dd" },
    ],
  },
];

const foils = (grams: number): Bowl => ({
  title: "Foils, check every 10 minutes",
  parts: [
    { name: "Lightener", amount: grams, unit: "g", tone: "#a9b9d8" },
    { name: "6% developer", amount: grams * 2, unit: "ml", tone: "#efe9dd" },
  ],
});

const toner = (shade: string, tone: string): Bowl => ({
  title: "Toner, up to 20 minutes",
  parts: [
    { name: shade, amount: 30, unit: "g", tone },
    { name: "1.9% developer", amount: 60, unit: "ml", tone: "#efe9dd" },
  ],
});

export const firstDay: Visit[] = [
  visit("a1", 0, "9:00", "cut", "Joan Whitlock", "Same as always, off the collar.", done("cash")),
  visit("a2", 0, "10:00", "roots", "Leila Nazari", "Patch test done 2 February.", {
    ...done("card", ["shampoo"]),
    bowls: roots("5.0 light brown", "#6b4a35", 40),
  }),
  lunch("a3", 0, "11:30", "done"),
  visit(
    "a4",
    0,
    "12:00",
    "balayage",
    "Saoirse Quinlan",
    "Keep the front soft, nothing above the cheekbone. Patch test done 1 February.",
    { status: "chair", bowls: [foils(40), toner("9.1 ash blonde", "#cbb894")] },
  ),
  visit("a5", 0, "15:15", "cut", "Hana Kimura", "Growing out a bob. Only tidy the ends."),
  visit("a6", 0, "16:15", "blow", "Odette Marchand", "Dinner tonight. Big round brush, no oil."),
  visit("a7", 0, "17:30", "cut", "Sione Tupou", "Thick hair, book the full hour."),

  visit("b1", 1, "9:30", "dry", "Callum Brodie", "Grade 3 at the sides.", done("card")),
  visit("b2", 1, "10:15", "cut", "Petra Novak", "Left side grows faster.", done("card")),
  visit("b3", 1, "11:15", "cut", "Amara Diallo", "Curls: cut dry first, then wash.", {
    ...done("card", ["bond"]),
  }),
  lunch("b4", 1, "12:15", "done"),
  visit(
    "b5",
    1,
    "12:45",
    "cut",
    "Matteo Ricci",
    "Two fingers off the top. In a hurry, back at work by 14:00.",
    {
      status: "chair",
    },
  ),
  visit("b6", 1, "14:15", "cut", "Yusra Haddad", "Prefers the chair by the wall."),
  visit("b7", 1, "15:15", "half", "Freya Lindqvist", "Patch test done 3 February.", {
    bowls: [foils(30), toner("10.1 pale ash", "#ddd0b4")],
  }),
  visit("b8", 1, "18:00", "blow", "Gwen Parry", "Comes straight from the train."),

  visit("c1", 2, "9:00", "half", "Beatriz Lobo", "Finer foils around the face.", {
    ...done("card"),
    bowls: [foils(30), toner("8.3 golden blonde", "#c69a5c")],
  }),
  visit("c2", 2, "11:00", "blow", "Zofia Wilk", "Smooth, parted on the right.", done("cash")),
  visit("c3", 2, "11:45", "gloss", "Eun-ji Park", "Patch test done 1 February.", {
    ...done("card"),
    bowls: [toner("7.1 ash blonde", "#a08a6b")],
  }),
  lunch("c4", 2, "12:30", "done"),
  visit("c5", 2, "14:00", "roots", "Ngozi Balogun", "Patch test done 2 February.", {
    bowls: roots("4.0 brown", "#4b3227", 45),
  }),
  visit("c6", 2, "16:30", "cut", "Linh Tran", "First visit. Bringing a photo."),

  visit("d1", 3, "11:00", "restyle", "Rafael Nunes", "From long to jaw length.", done("card")),
  visit("d2", 3, "12:15", "dry", "Viktor Sokolov", "Just the fringe and neck.", done("cash")),
  visit("d3", 3, "13:00", "blow", "Hollis Reyes", "Loose waves. Sensitive to scent.", {
    status: "chair",
  }),
  lunch("d4", 3, "13:45", "booked"),
  visit("d5", 3, "14:15", "up", "Maëlle Roche", "Civil ceremony at 16:30. Low knot, own pins."),
  visit("d6", 3, "16:00", "cut", "Tariq Aziz", "Keep the length on top."),
  visit("d7", 3, "17:00", "roots", "Birgit Olsen", "Patch test done 1 February.", {
    bowls: roots("7.3 golden blonde", "#b08347", 35),
  }),
];

export const end = (v: Visit) => v.start + v.length;

export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

export const span = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m}` : `${h} h`;
};

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export const due = (v: Visit) =>
  extras.reduce((sum, e) => sum + (v.extras.includes(e.id) ? e.price : 0), v.price);
