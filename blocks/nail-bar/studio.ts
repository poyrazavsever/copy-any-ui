/** Everything the studio sells and when it is open. Prices in pounds, times in minutes. */

export type ShapeId = "round" | "square" | "almond";
export type LengthId = "short" | "medium" | "long";
export type DayId = "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type PersonId = "imani" | "bea" | "thuy" | "marnie";
export type ExtraId = "off" | "repair" | "massage" | "feet";

export const SHAPES: { id: ShapeId; name: string }[] = [
  { id: "round", name: "Round" },
  { id: "square", name: "Square" },
  { id: "almond", name: "Almond" },
];

export const LENGTHS: { id: LengthId; name: string; price: number; minutes: number }[] = [
  { id: "short", name: "Short", price: 32, minutes: 45 },
  { id: "medium", name: "Medium", price: 44, minutes: 70 },
  { id: "long", name: "Long", price: 52, minutes: 90 },
];

/** Almond takes a little more filing. */
export const ALMOND = { price: 3, minutes: 5 };
export const TIDY = { price: 22, minutes: 30 };

export const EXTRAS: {
  id: ExtraId;
  name: string;
  note: string;
  price: number;
  minutes: number;
}[] = [
  { id: "off", name: "Old gel off", note: "Soaked, never scraped", price: 14, minutes: 20 },
  { id: "repair", name: "One repair", note: "For the nail that broke", price: 6, minutes: 10 },
  { id: "massage", name: "Hand massage", note: "Elbow to fingertip", price: 10, minutes: 15 },
  { id: "feet", name: "Toes to match", note: "Same colour, both feet", price: 38, minutes: 55 },
];

export const SKINS = [
  { id: "fair", name: "Fair", base: "#f8d6c4", shade: "#e8b39d" },
  { id: "light", name: "Light", base: "#e9b993", shade: "#d1976c" },
  { id: "medium", name: "Medium", base: "#c78b5f", shade: "#a66c42" },
  { id: "brown", name: "Brown", base: "#935d3d", shade: "#74442a" },
  { id: "deep", name: "Deep", base: "#5f392a", shade: "#43251a" },
] as const;
export type SkinId = (typeof SKINS)[number]["id"];

export const MOODS = [
  {
    name: "Quiet",
    line: "For work, weddings and people who say they never wear polish.",
    polishes: [
      { id: "bare-minimum", name: "Bare Minimum", hex: "#e8ab9c" },
      { id: "oat-milk", name: "Oat Milk", hex: "#f0e4d4" },
      { id: "rosy-elbow", name: "Rosy Elbow", hex: "#d17f8b" },
      { id: "wet-pebble", name: "Wet Pebble", hex: "#a2959d" },
    ],
  },
  {
    name: "Loud",
    line: "Seen from across the road.",
    polishes: [
      { id: "cherry-stone", name: "Cherry Stone", hex: "#c70f2f" },
      { id: "traffic-cone", name: "Traffic Cone", hex: "#ff6426" },
      { id: "karaoke", name: "Karaoke", hex: "#f2479a" },
      { id: "deep-end", name: "Deep End", hex: "#1f55d0" },
    ],
  },
  {
    name: "Sweet",
    line: "Soft, milky, a little bit silly.",
    polishes: [
      { id: "lemon-rind", name: "Lemon Rind", hex: "#f8d84a" },
      { id: "pea-shoot", name: "Pea Shoot", hex: "#a5d59a" },
      { id: "duck-egg", name: "Duck Egg", hex: "#9fd3dc" },
      { id: "lie-in", name: "Lie-in Lilac", hex: "#a583e6" },
    ],
  },
  {
    name: "Late",
    line: "Nearly black, until the light hits.",
    polishes: [
      { id: "last-train", name: "Last Train", hex: "#1d2a5e" },
      { id: "black-grape", name: "Black Grape", hex: "#521b57" },
      { id: "under-ferns", name: "Under Ferns", hex: "#1c4f3c" },
      { id: "cold-coffee", name: "Cold Coffee", hex: "#4c2b22" },
    ],
  },
];
export const POLISHES = MOODS.flatMap((m) => m.polishes);

export type Look = {
  shape: ShapeId;
  length: LengthId;
  polish: string;
  tidy: boolean;
  extras: ExtraId[];
};

export const polishOf = (id: string) => POLISHES.find((p) => p.id === id) ?? POLISHES[0];
export const lengthOf = (id: LengthId) => LENGTHS.find((l) => l.id === id) ?? LENGTHS[0];

/** The lines of the bill, and their sum. */
export function quote({ shape, length, polish, tidy, extras }: Look) {
  const size = lengthOf(length);
  const almond = shape === "almond";
  const main = tidy
    ? { id: "main", name: "A tidy, no polish", ...TIDY }
    : {
        id: "main",
        name: `${size.name} ${shape}, ${polishOf(polish).name}`,
        price: size.price + (almond ? ALMOND.price : 0),
        minutes: size.minutes + (almond ? ALMOND.minutes : 0),
      };
  const lines = [main, ...EXTRAS.filter((e) => extras.includes(e.id))].map(
    ({ id, name, price, minutes }) => ({ id, name, price, minutes }),
  );
  return {
    lines,
    price: lines.reduce((a, l) => a + l.price, 0),
    minutes: lines.reduce((a, l) => a + l.minutes, 0),
  };
}

export const DAYS: {
  id: DayId;
  name: string;
  short: string;
  js: number;
  open: number;
  close: number;
}[] = [
  { id: "tue", name: "Tuesday", short: "Tue", js: 2, open: 10, close: 18 },
  { id: "wed", name: "Wednesday", short: "Wed", js: 3, open: 10, close: 18 },
  { id: "thu", name: "Thursday", short: "Thu", js: 4, open: 12, close: 20 },
  { id: "fri", name: "Friday", short: "Fri", js: 5, open: 10, close: 18 },
  { id: "sat", name: "Saturday", short: "Sat", js: 6, open: 9, close: 17 },
  { id: "sun", name: "Sunday", short: "Sun", js: 0, open: 11, close: 16 },
];
export const dayOf = (id: DayId) => DAYS.find((d) => d.id === id) ?? DAYS[0];

/** Who works when, and the hours that are already taken. */
export const TEAM: {
  id: PersonId;
  name: string;
  does: string;
  days: Partial<Record<DayId, [number, number][]>>;
}[] = [
  {
    id: "imani",
    name: "Imani",
    does: "Almond shapes, very steady hands",
    days: {
      tue: [[10, 11.5]],
      wed: [[13, 14]],
      thu: [[15, 17]],
      fri: [
        [10, 12],
        [16, 17],
      ],
    },
  },
  {
    id: "bea",
    name: "Bea",
    does: "Repairs and nervous nail biters",
    days: { tue: [[14, 15.5]], thu: [[12, 13]], fri: [[13, 14.5]], sat: [[9, 12]] },
  },
  {
    id: "thuy",
    name: "Thuy",
    does: "Long lengths, knows every colour",
    days: { wed: [[10, 11]], thu: [[17, 19]], sat: [[12, 14]], sun: [[11, 12]] },
  },
  {
    id: "marnie",
    name: "Marnie",
    does: "Toes, massage, good playlists",
    days: {
      fri: [[11, 13]],
      sat: [
        [10, 11],
        [15, 16],
      ],
      sun: [[14, 15]],
    },
  },
];

/** Every half hour at which somebody has a gap long enough, with the person who has it. */
export function slots(day: DayId, person: PersonId | "anyone", minutes: number) {
  const { open, close } = dayOf(day);
  const found: { at: number; person: PersonId }[] = [];
  for (let at = open; at + minutes / 60 <= close; at += 0.5) {
    const free = TEAM.find((t) => {
      const busy = t.days[day];
      if (!busy || (person !== "anyone" && person !== t.id)) return false;
      return busy.every(([from, to]) => at + minutes / 60 <= from || at >= to);
    });
    if (free) found.push({ at, person: free.id });
  }
  return found;
}

export const clock = (at: number) =>
  `${String(Math.floor(at)).padStart(2, "0")}:${at % 1 ? "30" : "00"}`;

export const duration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
};
