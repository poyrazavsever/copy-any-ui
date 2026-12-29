export type DishId =
  | "bread"
  | "eggs"
  | "olives"
  | "cheese"
  | "tomatoes"
  | "honey"
  | "jam"
  | "butter"
  | "cucumber"
  | "boiled"
  | "halloumi"
  | "potatoes"
  | "orange"
  | "pancakes";

export type Dish = {
  id: DishId;
  name: string;
  /** Price in pence. */
  price: number;
  /** Radius of the plate, in table units. */
  r: number;
  /** How much of one breakfast it is, in hundredths of a person. */
  feeds: number;
};

export const DISHES: Dish[] = [
  { id: "bread", name: "Sourdough", price: 300, r: 20, feeds: 50 },
  { id: "eggs", name: "Fried eggs", price: 650, r: 21, feeds: 70 },
  { id: "boiled", name: "Boiled eggs", price: 400, r: 16, feeds: 45 },
  { id: "olives", name: "Olives", price: 350, r: 14, feeds: 20 },
  { id: "cheese", name: "White cheese", price: 450, r: 16, feeds: 35 },
  { id: "halloumi", name: "Grilled halloumi", price: 550, r: 18, feeds: 45 },
  { id: "tomatoes", name: "Tomatoes", price: 350, r: 17, feeds: 20 },
  { id: "cucumber", name: "Cucumber", price: 300, r: 15, feeds: 15 },
  { id: "potatoes", name: "Crisp potatoes", price: 450, r: 18, feeds: 50 },
  { id: "pancakes", name: "Pancakes", price: 600, r: 19, feeds: 70 },
  { id: "honey", name: "Honeycomb", price: 400, r: 14, feeds: 25 },
  { id: "jam", name: "Cherry jam", price: 250, r: 12, feeds: 15 },
  { id: "butter", name: "Salted butter", price: 200, r: 12, feeds: 10 },
  { id: "orange", name: "Orange slices", price: 350, r: 16, feeds: 25 },
];

export const DISH = Object.fromEntries(DISHES.map((d) => [d.id, d])) as Record<DishId, Dish>;

export type SetId = "two" | "four";

export type BreakfastSet = { id: SetId; people: number; price: number; plates: DishId[] };

export const SETS: Record<SetId, BreakfastSet> = {
  two: {
    id: "two",
    people: 2,
    price: 2200,
    plates: ["eggs", "bread", "olives", "cheese", "tomatoes", "jam", "butter"],
  },
  four: {
    id: "four",
    people: 4,
    price: 4500,
    plates: [
      "eggs",
      "bread",
      "olives",
      "halloumi",
      "tomatoes",
      "honey",
      "eggs",
      "cheese",
      "potatoes",
      "bread",
      "jam",
      "cucumber",
      "butter",
    ],
  },
};

export const MAX_PEOPLE = 8;

/** Whole pounds stay short: £22, £3.50. */
export const pounds = (pence: number) =>
  pence % 100 ? `£${(pence / 100).toFixed(2)}` : `£${pence / 100}`;
export const exact = (pence: number) => `£${(pence / 100).toFixed(2)}`;

const sum = (list: DishId[], key: "price" | "feeds") =>
  list.reduce((total, id) => total + DISH[id][key], 0);

export const separately = (set: BreakfastSet) => sum(set.plates, "price");

function take(from: DishId[], set: BreakfastSet) {
  const rest = [...from];
  for (const id of set.plates) {
    const at = rest.indexOf(id);
    if (at < 0) return null;
    rest.splice(at, 1);
  }
  return rest;
}

/** Whole sets found on the table are charged at the set price, the larger one first. */
export function bill(plates: DishId[], people: number) {
  let rest = plates;
  let saving = 0;
  for (const set of [SETS.four, SETS.two]) {
    for (let next = take(rest, set); next; next = take(rest, set)) {
      saving += separately(set) - set.price;
      rest = next;
    }
  }
  const total = sum(plates, "price") - saving;
  return { total, saving, each: Math.ceil(total / people) };
}

/** "Enough for" counts whole people; an average plate is about 40 hundredths of a breakfast. */
export function enough(plates: DishId[], people: number) {
  const feeds = sum(plates, "feeds");
  const fed = Math.floor(feeds / 100);
  if (!plates.length) return { fed, title: "Nothing here yet", hint: "Bread is a good start." };
  const title = fed ? `Enough for ${fed}` : "Just a nibble";
  const more = Math.ceil((people * 100 - feeds) / 40);
  if (more > 0) {
    return {
      fed,
      title,
      hint: `About ${more} more ${more === 1 ? "plate" : "plates"} for ${people}.`,
    };
  }
  if (feeds > people * 100 + 120) {
    return { fed, title, hint: "Plenty. We have boxes for the rest." };
  }
  const all = people === 1 ? "you" : people === 2 ? "both of you" : `all ${people} of you`;
  return { fed, title, hint: `That feeds ${all}.` };
}

/* ---------- where things stand on the table ---------- */

export type Plate = {
  key: number;
  dish: DishId;
  x: number;
  y: number;
  /** Final angle of the plate in degrees. */
  turn: number;
  /** Place in the queue when several plates arrive together. */
  wait: number;
  leaving?: boolean;
};

export const radius = (people: number) => Math.sqrt(Math.max(people, 1.5) * 2150);

/** One person sits at the bottom, two face each other, four sit on the diagonals. */
export const seatAngle = (seat: number, people: number) =>
  people === 1 ? 90 : 90 + ((seat + 0.5) * 360) / people;

export const CUP = 8;

const round = (n: number) => Math.round(n * 100) / 100;

/** One cup of tea a head, a little to the side of each chair. */
export function cups(people: number) {
  const R = radius(people);
  return Array.from({ length: people }, (_, seat) => {
    const a = (seatAngle(seat, people) * Math.PI) / 180 - 15 / R;
    return { x: round(Math.cos(a) * (R - 13)), y: round(Math.sin(a) * (R - 13)), r: CUP };
  });
}

type Circle = { x: number; y: number; r: number };

function push(a: Circle, b: Circle, gap: number, force: number, fixed: boolean) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 0.01;
  const over = a.r + b.r + gap - d;
  if (over <= 0) return;
  const step = (over * force) / d / (fixed ? 1 : 2);
  a.x -= dx * step;
  a.y -= dy * step;
  if (!fixed) {
    b.x += dx * step;
    b.y += dy * step;
  }
}

/** Moves the plates apart until none touch. Returns null when they do not fit. */
export function settle(plates: Plate[], people: number): Plate[] | null {
  const R = radius(people);
  const fixed = cups(people);
  const discs: Circle[] = plates
    .filter((p) => !p.leaving)
    .map((p) => ({ x: p.x, y: p.y, r: DISH[p.dish].r }));

  const pass = (gap: number, force: number) => {
    discs.forEach((a, i) => {
      for (let j = i + 1; j < discs.length; j++) push(a, discs[j], gap, force, false);
      for (const cup of fixed) push(a, cup, Math.min(gap, 3), force, true);
      const d = Math.hypot(a.x, a.y);
      const max = Math.max(0, R - a.r - 4);
      if (d > max) {
        a.x *= max / d;
        a.y *= max / d;
      }
    });
  };
  // First everybody makes generous room, then only as much as it takes.
  for (let i = 0; i < 60; i++) pass(8, 0.3);
  for (let i = 0; i < 400; i++) pass(2.5, 0.8);

  const near = (a: Circle, b: Circle) => Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 0.5;
  const touching = discs.some(
    (a, i) => discs.some((b, j) => j > i && near(a, b)) || fixed.some((cup) => near(a, cup)),
  );
  if (touching) return null;

  let at = 0;
  return plates.map((p) => {
    if (p.leaving) return p;
    const disc = discs[at++];
    return { ...p, x: round(disc.x), y: round(disc.y) };
  });
}

/** The emptiest spot, nearest the middle when several are as good. */
function freeSpot(plates: Plate[], people: number, r: number) {
  const R = radius(people);
  const taken: Circle[] = [
    ...cups(people),
    ...plates.filter((p) => !p.leaving).map((p) => ({ x: p.x, y: p.y, r: DISH[p.dish].r })),
  ];
  let best = { x: 0, y: 0, score: Number.NEGATIVE_INFINITY };
  for (let ring = 0; ring <= 8; ring++) {
    const d = (Math.max(0, R - r - 4) * ring) / 8;
    const steps = ring ? ring * 8 : 1;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + ring;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d;
      const room = Math.min(6, ...taken.map((c) => Math.hypot(c.x - x, c.y - y) - c.r - r));
      const score = room - d * 0.02;
      if (score > best.score + 0.001) best = { x, y, score };
    }
  }
  return best;
}

export type Table = { people: number; plates: Plate[]; next: number; note: string };

function setDown(table: Table, dish: DishId, wait = 0): Table | null {
  const { x, y } = freeSpot(table.plates, table.people, DISH[dish].r);
  const plate: Plate = { key: table.next, dish, x, y, turn: ((table.next * 47) % 50) - 25, wait };
  const plates = settle([...table.plates, plate], table.people);
  return plates && { ...table, plates, next: table.next + 1 };
}

function lay(people: number, dishes: DishId[], from = 1): Table {
  let table: Table = { people, plates: [], next: from, note: "" };
  dishes.forEach((dish, i) => {
    table = setDown(table, dish, i) ?? table;
  });
  return table;
}

export const START: Table = lay(4, [
  "eggs",
  "bread",
  "olives",
  "halloumi",
  "tomatoes",
  "honey",
  "cheese",
  "jam",
  "orange",
  "cucumber",
]);

export type Action =
  | { type: "add"; dish: DishId }
  | { type: "take"; dish: DishId; key?: number }
  | { type: "gone"; key: number }
  | { type: "people"; people: number }
  | { type: "set"; set: SetId }
  | { type: "clear" };

export function reducer(table: Table, action: Action): Table {
  switch (action.type) {
    case "add": {
      const next = setDown(table, action.dish);
      if (next) return { ...next, note: `${DISH[action.dish].name} on the table.` };
      const way =
        table.people < MAX_PEOPLE
          ? "Take a plate off, or add a person."
          : "Take a plate off first.";
      return { ...table, note: `This table is full. ${way}` };
    }
    case "take": {
      const on = table.plates.filter((p) => p.dish === action.dish && !p.leaving);
      const plate = on.find((p) => p.key === action.key) ?? on.at(-1);
      if (!plate) return table;
      return {
        ...table,
        plates: table.plates.map((p) => (p === plate ? { ...p, leaving: true } : p)),
        note: `${DISH[action.dish].name} taken off.`,
      };
    }
    case "gone":
      return { ...table, plates: table.plates.filter((p) => p.key !== action.key) };
    case "people": {
      const people = Math.min(MAX_PEOPLE, Math.max(1, action.people));
      if (people === table.people) return table;
      const k = radius(people) / radius(table.people);
      const moved = table.plates.map((p) => ({ ...p, x: round(p.x * k), y: round(p.y * k) }));
      const plates = settle(moved, people);
      if (!plates) {
        return { ...table, note: "Too many plates for a smaller table. Take one off first." };
      }
      return { ...table, people, plates, note: `Table for ${people}.` };
    }
    case "set": {
      const set = SETS[action.set];
      return {
        ...lay(set.people, set.plates, table.next),
        note: `Breakfast for ${action.set} is on the table.`,
      };
    }
    case "clear":
      return {
        ...table,
        plates: table.plates.map((p) => ({ ...p, leaving: true })),
        note: "Table cleared.",
      };
  }
}
