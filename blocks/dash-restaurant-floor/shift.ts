/** The evening: tables, guests, bookings, and the rules for seating them. All times are minutes of the day. */

export type Stage = "free" | "seated" | "ordered" | "eating" | "paying";
export type Party = {
  id: string;
  name: string;
  size: number;
  /** Booked for. Walk-ins have none. */
  due?: number;
  /** Came through the door. */
  here?: number;
  /** Sat down. */
  sat?: number;
};
export type Sitting = { party: Party; stage: Exclude<Stage, "free">; since: number };
export type Shift = {
  /** By table number. Two joined tables keep their guests under the lower number. */
  sittings: Record<number, Sitting>;
  /** Lower numbers of the pairs that stand together. */
  joined: number[];
  list: Party[];
  gone: Party[];
  walkIns: number;
};

/** wide: place on a 1000 x 530 floor. tall: place on a 390 x 780 floor for phones. */
export type Table = {
  id: number;
  seats: number;
  w: number;
  h: number;
  round?: boolean;
  wide: [number, number];
  tall: [number, number];
};

const at = (h: number, m: number) => h * 60 + m;
export const NOW = at(19, 40);
export const KITCHEN_LIMIT = 16;
export const SLOTS = [0, 1, 2, 3, 4, 5, 6].map((n) => at(18, 0) + n * 30);

const two = { seats: 2, w: 72, h: 72 };
const four = { seats: 4, w: 84, h: 84 };
const six = { seats: 6, w: 152, h: 84 };

export const TABLES: Table[] = [
  { id: 1, ...two, wide: [86, 80], tall: [66, 66] },
  { id: 2, ...two, wide: [216, 80], tall: [195, 66] },
  { id: 3, ...two, wide: [370, 80], tall: [322, 66] },
  { id: 4, ...two, wide: [500, 80], tall: [322, 190] },
  { id: 5, ...two, wide: [630, 80], tall: [322, 318] },
  { id: 6, ...four, wide: [86, 266], tall: [66, 190] },
  { id: 7, ...four, wide: [226, 266], tall: [195, 190] },
  { id: 8, ...four, wide: [410, 266], tall: [66, 318] },
  { id: 9, ...four, wide: [550, 266], tall: [195, 318] },
  { id: 10, ...four, wide: [86, 446], tall: [66, 446] },
  { id: 11, ...four, wide: [226, 446], tall: [195, 446] },
  { id: 12, ...four, wide: [410, 446], tall: [66, 574] },
  { id: 13, ...four, wide: [550, 446], tall: [195, 574] },
  { id: 14, seats: 6, w: 98, h: 98, round: true, wide: [846, 266], tall: [322, 510] },
  { id: 15, ...six, wide: [846, 80], tall: [102, 704] },
  { id: 16, ...six, wide: [846, 446], tall: [288, 704] },
];

/** Lower number of each pair that can be pushed together with its right-hand neighbour. */
export const PAIRS = [1, 6, 8, 10, 12];

export const tableOf = (id: number) => TABLES.find((t) => t.id === id) as Table;
const pairOf = (id: number) => PAIRS.find((p) => p === id || p + 1 === id);

export const hhmm = (t: number) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

const sitting = (
  name: string,
  size: number,
  sat: number,
  stage: Sitting["stage"],
  since: number,
): Sitting => ({ party: { id: `sat-${hhmm(sat)}-${name}`, name, size, sat }, stage, since });

export const OPENING: Shift = {
  sittings: {
    1: sitting("Haruka Mori", 2, at(18, 55), "eating", at(19, 21)),
    2: sitting("Walk-in", 2, at(19, 31), "seated", at(19, 31)),
    4: sitting("Renzo Vitale", 2, at(18, 30), "paying", at(19, 36)),
    5: sitting("Walk-in", 1, at(19, 12), "ordered", at(19, 18)),
    6: sitting("Päivi Aaltonen", 4, at(18, 45), "eating", at(19, 14)),
    7: sitting("Luz Castellanos", 3, at(19, 20), "ordered", at(19, 29)),
    9: sitting("Gethin Prosser", 4, at(19, 22), "seated", at(19, 22)),
    10: sitting("Thuy Nguyen", 4, at(18, 40), "eating", at(19, 5)),
    11: sitting("Walk-in", 3, at(19, 5), "ordered", at(19, 19)),
    14: sitting("Samira Benali", 5, at(19, 2), "eating", at(19, 34)),
    16: sitting("Stelios Papadakis", 6, at(18, 20), "paying", at(19, 33)),
  },
  joined: [],
  gone: [
    { id: "gone-1", name: "Walk-in", size: 2, sat: at(18, 5) },
    { id: "gone-2", name: "Oona Birch", size: 2, sat: at(18, 0) },
  ],
  list: [
    { id: "quintero", name: "Marisol Quintero", size: 7, due: at(19, 30), here: at(19, 32) },
    { id: "baek", name: "Eun-ji Baek", size: 2, due: at(19, 45), here: at(19, 37) },
    { id: "rahimi", name: "Farid Rahimi", size: 4, due: at(19, 45) },
    { id: "einars", name: "Sól Einarsdóttir", size: 4, due: at(20, 0) },
    { id: "carvalho", name: "Nuno Carvalho", size: 8, due: at(20, 0) },
    { id: "kamau", name: "Wanjiru Kamau", size: 2, due: at(20, 0) },
    { id: "hollis", name: "Bryn Hollis", size: 5, due: at(20, 15) },
    { id: "pillai", name: "Anand Pillai", size: 3, due: at(20, 30) },
    { id: "wilk", name: "Zofia Wilk", size: 2, due: at(21, 0) },
  ],
  walkIns: 0,
};

/* Tables standing together count as one unit. */

export type Unit = { ids: number[]; seats: number; join: boolean };

export function unitOf(shift: Shift, id: number): number[] {
  const p = pairOf(id);
  return p !== undefined && shift.joined.includes(p) ? [p, p + 1] : [id];
}
export const sittingAt = (shift: Shift, id: number): Sitting | undefined =>
  shift.sittings[unitOf(shift, id)[0]];
export const stageAt = (shift: Shift, id: number): Stage => sittingAt(shift, id)?.stage ?? "free";
export const seatsOf = (ids: number[]) => ids.reduce((n, id) => n + tableOf(id).seats, 0);
export const unitName = (ids: number[]) =>
  ids.length > 1 ? `Tables ${ids[0]} and ${ids[1]}` : `Table ${ids[0]}`;

/** The free neighbour a table can be pushed against. */
export function partner(shift: Shift, id: number) {
  const p = pairOf(id);
  if (p === undefined || shift.joined.includes(p)) return undefined;
  const other = p === id ? p + 1 : p;
  return stageAt(shift, id) === "free" && stageAt(shift, other) === "free" ? other : undefined;
}

/** Free places for a party, closest fit first. Tables are only moved when nothing standing is big enough. */
export function fits(shift: Shift, size: number): Unit[] {
  const standing = TABLES.map((t) => unitOf(shift, t.id))
    .filter((ids, i) => ids[0] === TABLES[i].id && !shift.sittings[ids[0]])
    .map((ids) => ({ ids, seats: seatsOf(ids), join: false }));
  const enough = (units: Unit[]) =>
    units.filter((u) => u.seats >= size).sort((a, b) => a.seats - b.seats || a.ids[0] - b.ids[0]);
  const found = enough(standing);
  if (found.length > 0) return found.slice(0, 3);
  return enough(
    PAIRS.filter((p) => partner(shift, p)).map((p) => ({
      ids: [p, p + 1],
      seats: seatsOf([p, p + 1]),
      join: true,
    })),
  ).slice(0, 3);
}

/* Waiting too long. */

const LIMITS = { seated: 10, ordered: 25, eating: Number.POSITIVE_INFINITY, paying: 10 };
const FOR = { seated: "to order", ordered: "for food", eating: "", paying: "to pay" };
export const limitOf = (x: Sitting) => LIMITS[x.stage];
export const isLate = (x?: Sitting) => x !== undefined && NOW - x.since > LIMITS[x.stage];

export function longest(shift: Shift) {
  const late = Object.entries(shift.sittings)
    .filter(([, x]) => isLate(x))
    .sort(([, a], [, b]) => a.since - b.since);
  if (late.length === 0) return undefined;
  const [id, x] = late[0];
  return { ids: unitOf(shift, Number(id)), minutes: NOW - x.since, what: FOR[x.stage] };
}

/* What the host does. */

const NEXT = { seated: "ordered", ordered: "eating", eating: "paying" } as const;

export function seat(shift: Shift, partyId: string, unit: Unit): Shift {
  const party = shift.list.find((p) => p.id === partyId);
  if (!party) return shift;
  return {
    ...shift,
    joined: unit.join ? [...shift.joined, unit.ids[0]] : shift.joined,
    list: shift.list.filter((p) => p !== party),
    sittings: {
      ...shift.sittings,
      [unit.ids[0]]: { party: { ...party, sat: NOW }, stage: "seated", since: NOW },
    },
  };
}

/** One step further. After paying the table is free again and joined tables go back to their places. */
export function advance(shift: Shift, id: number): Shift {
  const key = unitOf(shift, id)[0];
  const x = shift.sittings[key];
  if (!x) return shift;
  if (x.stage !== "paying") {
    return {
      ...shift,
      sittings: { ...shift.sittings, [key]: { ...x, stage: NEXT[x.stage], since: NOW } },
    };
  }
  const { [key]: _left, ...sittings } = shift.sittings;
  return {
    ...shift,
    sittings,
    joined: shift.joined.filter((p) => p !== key),
    gone: [...shift.gone, x.party],
  };
}

export function togglePair(shift: Shift, id: number): Shift {
  const p = pairOf(id);
  if (p === undefined) return shift;
  const joined = shift.joined.includes(p)
    ? shift.joined.filter((n) => n !== p)
    : [...shift.joined, p];
  return { ...shift, joined };
}

export const arrive = (shift: Shift, id: string): Shift => ({
  ...shift,
  list: shift.list.map((p) => (p.id === id ? { ...p, here: NOW } : p)),
});
export const strike = (shift: Shift, id: string): Shift => ({
  ...shift,
  list: shift.list.filter((p) => p.id !== id),
});
export const walkInId = (shift: Shift) => `walk-${shift.walkIns + 1}`;
export const walkIn = (shift: Shift, size: number): Shift => ({
  ...shift,
  walkIns: shift.walkIns + 1,
  list: [{ id: walkInId(shift), name: "Walk-in", size, here: NOW }, ...shift.list],
});

/* Covers: every guest counts in the half hour they sat down, or are expected to. */

export type Cover = { id: string; size: number; seated: boolean };

export function covers(shift: Shift): { from: number; parts: Cover[]; total: number }[] {
  const all = [
    ...[...shift.gone, ...Object.values(shift.sittings).map((x) => x.party)].map((p) => ({
      id: p.id,
      size: p.size,
      seated: true,
      when: p.sat ?? NOW,
    })),
    ...shift.list.map((p) => ({
      id: p.id,
      size: p.size,
      seated: false,
      when: Math.max(p.due ?? NOW, SLOTS[3]),
    })),
  ];
  return SLOTS.map((from) => {
    const parts = all.filter((c) => c.when >= from && c.when < from + 30);
    return { from, parts, total: parts.reduce((n, c) => n + c.size, 0) };
  });
}

export const guestsIn = (shift: Shift) =>
  Object.values(shift.sittings).reduce((n, x) => n + x.party.size, 0);
export const ALL_SEATS = TABLES.reduce((n, t) => n + t.seats, 0);

/* Chairs. Offsets from the middle of the table, or of both tables once they stand together. */

export type Chair = {
  key: string;
  table: number;
  x: number;
  y: number;
  turn: number;
  /** Stands between the two tables and has to leave before they meet. */
  between: boolean;
  /** The order in which guests take the seats. */
  order: number;
};

const OUT = 10;

function around(t: Table): Omit<Chair, "key" | "table" | "between" | "order">[] {
  const x = t.w / 2 + OUT;
  const y = t.h / 2 + OUT;
  if (t.round) {
    return [0, 180, 60, 240, 120, 300].map((turn) => {
      const a = (turn * Math.PI) / 180;
      return {
        x: Math.round(Math.sin(a) * x * 100) / 100,
        y: Math.round(-Math.cos(a) * y * 100) / 100,
        turn,
      };
    });
  }
  if (t.seats === 6) {
    return [0, -50, 50].flatMap((dx) => [
      { x: dx, y: -y, turn: 0 },
      { x: dx, y, turn: 180 },
    ]);
  }
  const sides = [
    { x: -x, y: 0, turn: -90 },
    { x, y: 0, turn: 90 },
  ];
  return t.seats === 2 ? sides : [...sides, { x: 0, y: -y, turn: 0 }, { x: 0, y, turn: 180 }];
}

export function chairs(shift: Shift): Chair[] {
  return TABLES.flatMap((t) => {
    const p = pairOf(t.id);
    const joined = p !== undefined && shift.joined.includes(p);
    const left = p === t.id;
    return around(t).map((c, i) => {
      const base = { key: `${t.id}-${i}`, table: t.id };
      /* The left table's right chair, and the right table's left chair. */
      const between = p !== undefined && i === (left ? 1 : 0);
      if (!joined) return { ...base, ...c, between, order: i };
      const y = t.h / 2 + OUT;
      if (between) {
        return {
          ...base,
          x: 0,
          y: left ? -y : y,
          turn: left ? 0 : 180,
          between,
          order: left ? 2 : 3,
        };
      }
      if (i < 2) {
        return { ...base, ...c, x: left ? -t.w - OUT : t.w + OUT, between, order: left ? 6 : 7 };
      }
      return { ...base, ...c, x: left ? -56 : 56, between, order: i - 2 + (left ? 0 : 4) };
    });
  });
}
