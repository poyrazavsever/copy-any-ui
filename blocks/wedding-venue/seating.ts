/** Everything the barn can hold, in metres. The plan, the prices and the words all read from here. */
export type Layout = "long" | "round" | "u";
export type Fit = "both" | "floor" | "none";
export type Chair = { x: number; y: number; a: number };
export type Table = { x: number; y: number; w: number; h: number; r: number; a: number };
export type Arrangement = {
  chairs: Chair[];
  tables: Table[];
  fit: Fit;
  used: number;
};

export const MIN = 40;
export const MAX = 160;
export const TABLES = 28;
export const HALL = { length: 27, width: 11 };

const START = 3;
const SEAT = 0.6;
const UNIT = 1.8;
const DEPTH = 0.9;
const TUCK = 0.12;
const ROUND = 0.85;
const COLUMN = 3;
/** Where the tables must end if the floor, or the floor and the band, are to go in. */
const LIMIT: Record<Fit, number> = { both: 18.1, floor: 21, none: 25 };
const ROWS = [[5.5], [3.6, 7.4], [2.2, 5.5, 8.8]];

const round = (n: number) => Math.round(n * 1000) / 1000;

function longTables(guests: number) {
  const pairs = guests / 2;
  const rows = ROWS[Math.min(3, Math.ceil(pairs / 24)) - 1];
  const chairs: Chair[] = [];
  const tables: Table[] = [];
  const inRow = rows.map((_, r) => Math.ceil((pairs - r) / rows.length));
  const units = inRow.map((n) => Math.ceil(n / 3));
  for (let p = 0; p < pairs; p++) {
    const r = p % rows.length;
    // Empty places are shared by both ends of the table.
    const spare = (units[r] * 3 - inRow[r]) / 2;
    const x = START + (Math.floor(p / rows.length) + 0.5 + spare) * SEAT;
    const off = DEPTH / 2 + TUCK;
    chairs.push({ x, y: rows[r] - off, a: -90 }, { x, y: rows[r] + off, a: 90 });
  }
  for (let c = 0; c < units[0]; c++) {
    rows.forEach((y, r) => {
      if (c < units[r])
        tables.push({ x: START + (c + 0.5) * UNIT, y, w: UNIT, h: DEPTH, r: 0.05, a: 0 });
    });
  }
  return { chairs, tables, end: START + units[0] * UNIT };
}

function roundTables(guests: number) {
  const count = Math.ceil(guests / 8);
  const chairs: Chair[] = [];
  const tables: Table[] = [];
  for (let t = 0; t < count; t++) {
    const column = Math.floor(t / 3);
    const inColumn = Math.min(3, count - column * 3);
    const row = inColumn === 3 ? t % 3 : inColumn === 2 ? (t % 3) * 2 : 1;
    const x = START + 1.35 + column * COLUMN;
    const y = ROWS[2][row];
    tables.push({ x, y, w: ROUND * 2, h: ROUND * 2, r: ROUND, a: 0 });
    const seats = Math.floor(guests / count) + (t < guests % count ? 1 : 0);
    for (let i = 0; i < seats; i++) {
      const a = 22.5 + (360 / seats) * i;
      const rad = (a * Math.PI) / 180;
      const d = ROUND + TUCK;
      chairs.push({ x: x + Math.cos(rad) * d, y: y + Math.sin(rad) * d, a });
    }
  }
  return { chairs, tables, end: START + Math.ceil(count / 3) * COLUMN - 0.3 };
}

function uTable(guests: number) {
  const chairs: Chair[] = [];
  const tables: Table[] = [];
  const arm = Math.min(11, Math.ceil((guests - 23) / 12));
  const off = DEPTH / 2 + TUCK;
  const back = START + DEPTH / 2;
  const [top, bottom] = [1.45, 9.55];
  for (let i = 0; i < 5; i++)
    tables.push({ x: back, y: 1.9 + i * UNIT, w: UNIT, h: DEPTH, r: 0.05, a: 90 });
  for (let i = 0; i < 15; i++) chairs.push({ x: back - off, y: 1.3 + i * SEAT, a: 180 });
  for (let i = 0; i < 10; i++) chairs.push({ x: back + off, y: 2.8 + i * SEAT, a: 0 });
  for (let c = 0; c < arm; c++)
    for (const y of [top, bottom])
      tables.push({ x: 3.9 + (c + 0.5) * UNIT, y, w: UNIT, h: DEPTH, r: 0.05, a: 0 });
  for (let j = 0; j < arm * 3; j++) {
    const x = 3.9 + (j + 0.5) * SEAT;
    chairs.push({ x, y: top - off, a: -90 }, { x, y: bottom + off, a: 90 });
    if (j > 0) chairs.push({ x, y: top + off, a: 90 }, { x, y: bottom - off, a: -90 });
  }
  if (guests > chairs.length) {
    // The U is full: the last few sit at one table in the middle.
    tables.push({ x: 8, y: 5.5, w: UNIT, h: DEPTH, r: 0.05, a: 0 });
    for (const dx of [-SEAT, 0, SEAT])
      chairs.push({ x: 8 + dx, y: 5.5 - off, a: -90 }, { x: 8 + dx, y: 5.5 + off, a: 90 });
  }
  return { chairs: chairs.slice(0, guests), tables, end: 3.9 + arm * UNIT };
}

const MAKE = { long: longTables, round: roundTables, u: uTable };

/** Places all 160 chairs and 28 tables. What is not needed stands in the store. */
export function arrange(guests: number, layout: Layout): Arrangement {
  const { chairs, tables, end } = MAKE[layout](guests);
  const fit: Fit = end <= LIMIT.both ? "both" : end <= LIMIT.floor ? "floor" : "none";
  const shift = Math.max(0, (LIMIT[fit] - end) / 2);
  const used = tables.length;
  const allChairs = chairs.map((c) => ({ x: round(c.x + shift), y: round(c.y), a: round(c.a) }));
  const allTables = tables.map((t) => ({ ...t, x: round(t.x + shift), y: round(t.y) }));
  for (let i = allChairs.length; i < MAX; i++) {
    const s = MAX - 1 - i;
    allChairs.push({
      x: [-2, -2.9, -1.1][Math.floor(s / 40)],
      y: round(4.35 + (s % 40) * 0.115),
      a: -90,
    });
  }
  for (let i = used; i < TABLES; i++)
    allTables.push({
      x: -2,
      y: round(1.4 + (TABLES - 1 - i) * 0.105),
      w: UNIT,
      h: 0.06,
      r: 0,
      a: 0,
    });
  return { chairs: allChairs, tables: allTables, fit, used };
}

const WORDS = ["no", "one", "two", "three"];

export function describe(guests: number, layout: Layout) {
  const { fit, used } = arrange(guests, layout);
  const rows = Math.min(3, Math.ceil(guests / 48));
  const seated =
    layout === "long"
      ? `${WORDS[rows]} long table${rows > 1 ? "s" : ""}`
      : layout === "round"
        ? `${used} round tables`
        : guests > 155
          ? "a U and one table inside it"
          : "one big U";
  const says = {
    both: "The dance floor fits, and so does the band.",
    floor: "The dance floor fits. The band does not, so book a DJ.",
    none: "No dance floor or band while you eat. We clear tables afterwards, which takes forty minutes.",
  }[fit];
  return { fit, seated, says };
}

/** Prices in pounds, VAT included. */
export const FOOD = 64;
export const ROOMS = 1160;
export const EXTRAS = [
  { id: "drink", name: "Welcome drink", price: 6, perHead: true },
  { id: "late", name: "Toasties at half past ten", price: 8, perHead: true },
  { id: "rooms", name: "All ten rooms, one night", price: ROOMS, perHead: false },
] as const;
export type ExtraId = (typeof EXTRAS)[number]["id"];

export type Saturday = { id: string; day: number; month: number; taken: boolean };
export const MONTHS = ["April", "May", "June", "July", "August", "September", "October"];
export const YEAR = 2027;

const TAKEN = new Set(
  "4-17 5-1 5-15 5-29 6-5 6-19 6-26 7-3 7-10 7-24 8-7 8-14 8-28 9-4 9-11 9-25 10-9".split(" "),
);

/** Every Saturday of the season, from 3 April 2027. */
export const SATURDAYS: Saturday[] = Array.from({ length: 31 }, (_, i) => {
  const date = new Date(Date.UTC(YEAR, 3, 3 + i * 7));
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const id = `${month}-${day}`;
  return { id, day, month, taken: TAKEN.has(id) };
});

export const hallPrice = (month: number) => (month === 4 || month === 10 ? 3900 : 4800);
export const dateName = (d: Saturday) => `${d.day} ${MONTHS[d.month - 4]}`;

export function bill(guests: number, extras: readonly ExtraId[], month: number) {
  const hall = hallPrice(month);
  const food = guests * FOOD;
  const extra = EXTRAS.filter((e) => extras.includes(e.id)).reduce(
    (sum, e) => sum + (e.perHead ? e.price * guests : e.price),
    0,
  );
  return { hall, food, extra, total: hall + food + extra };
}

export const pounds = (n: number) => `£${String(n).replace(/\B(?=(\d{3})+$)/g, ",")}`;
