export type Room = { id: number; kind: string; sleeps: number; price: number };

/** Top floor first, as on the house. */
export const floors: { name: string; rooms: Room[] }[] = [
  {
    name: "Third floor",
    rooms: [
      { id: 31, kind: "Single", sleeps: 1, price: 78 },
      { id: 32, kind: "Double", sleeps: 2, price: 112 },
      { id: 33, kind: "Double", sleeps: 2, price: 112 },
      { id: 34, kind: "Family", sleeps: 4, price: 168 },
    ],
  },
  {
    name: "Second floor",
    rooms: [
      { id: 21, kind: "Double", sleeps: 2, price: 118 },
      { id: 22, kind: "Double", sleeps: 2, price: 118 },
      { id: 23, kind: "Twin", sleeps: 2, price: 108 },
      { id: 24, kind: "Single", sleeps: 1, price: 82 },
      { id: 25, kind: "Suite", sleeps: 3, price: 186 },
    ],
  },
  {
    name: "First floor",
    rooms: [
      { id: 11, kind: "Twin", sleeps: 2, price: 104 },
      { id: 12, kind: "Double", sleeps: 2, price: 110 },
      { id: 13, kind: "Double", sleeps: 2, price: 110 },
      { id: 14, kind: "Family", sleeps: 4, price: 162 },
      { id: 15, kind: "Single", sleeps: 1, price: 80 },
    ],
  },
];
export const rooms = floors.flatMap((f) => f.rooms);
export const roomOf = (id: number) => rooms.find((r) => r.id === id) as Room;

/** Days of June. The board runs for two weeks from the 6th, today is Tuesday the 8th. */
export const START = 6;
export const DAYS = 14;
export const TODAY = 8;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekday = (day: number) => WEEKDAYS[(day - START + 14) % 7];
export const board = Array.from({ length: DAYS }, (_, i) => START + i);

export const BREAKFAST = 12;

export type Stay = {
  id: string;
  guest: string;
  people: number;
  room: number;
  /** First night and the morning of leaving. */
  from: number;
  to: number;
  /** The day a guest who is here already came into this room, when it was not the first one. */
  since?: number;
  state: "booked" | "in" | "out";
  /** Agreed when the stay was booked. It stays the same in another room. */
  rate: number;
  breakfast: boolean;
  note: string;
};

let count = 0;
const stay = (
  room: number,
  from: number,
  to: number,
  guest: string,
  people: number,
  state: Stay["state"] = "booked",
  breakfast = false,
  note = "",
): Stay => ({
  id: `s${++count}`,
  guest,
  people,
  room,
  from,
  to,
  state,
  rate: roomOf(room).price,
  breakfast,
  note,
});

export const stays: Stay[] = [
  stay(31, 6, 9, "Henrik Solberg", 1, "in", true),
  stay(31, 11, 14, "Yasmin Khoury", 1),
  stay(32, 5, 8, "Clara Whitcombe", 2, "in", true, "Left a suitcase at the desk until noon."),
  stay(
    32,
    8,
    11,
    "Amélie Rousseau",
    2,
    "booked",
    true,
    "Comes by train, around 18:00. Asked for a quiet room.",
  ),
  stay(33, 7, 10, "Takumi Mori", 2, "in", true),
  stay(33, 12, 17, "Ebele Nwosu", 2),
  stay(34, 10, 15, "Ragna Halvorsen", 4, "booked", true, "Two children, needs a cot."),
  stay(21, 6, 12, "Beatriz Moura", 2, "in"),
  stay(21, 13, 16, "Oskar Nyman", 2),
  stay(22, 6, 8, "Liam Corcoran", 1, "out"),
  stay(
    22,
    8,
    10,
    "Anneli Virtanen",
    1,
    "booked",
    false,
    "Late arrival, after 22:00. Key in the box.",
  ),
  stay(22, 14, 18, "Rafael Pinto", 2),
  stay(23, 7, 9, "Jia Wen Lim", 2, "in", true),
  stay(23, 9, 13, "Sanne Bakker", 2, "booked", true),
  stay(24, 8, 11, "Magnus Reeve", 1, "in"),
  stay(24, 15, 17, "Dorota Zielińska", 1),
  stay(25, 6, 8, "Evelyn Marsh", 2, "in", true),
  stay(25, 9, 12, "Irene Ferri", 2, "booked", true, "Here for a wedding anniversary."),
  stay(11, 7, 11, "Hugo Baptiste", 2, "in"),
  stay(11, 12, 14, "Mina Farahani", 2),
  stay(12, 8, 12, "Callista Doukas", 2, "booked", true, "Two bicycles for the shed."),
  stay(12, 15, 19, "Tobias Lang", 2),
  stay(13, 6, 9, "Aoife Brennan", 2, "in"),
  stay(13, 10, 14, "Samuel Adeleke", 1),
  stay(14, 7, 13, "Ioana Petrescu", 4, "in", true, "Allergic to nuts."),
  stay(15, 6, 7, "Paul Denning", 1, "out"),
  stay(15, 9, 11, "Ingrid Foss", 1),
];

export const nights = (x: Pick<Stay, "from" | "to">) => x.to - x.from;
export const total = (x: Stay) => nights(x) * (x.rate + (x.breakfast ? BREAKFAST * x.people : 0));
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const surname = (x: Stay) => x.guest.split(" ").slice(1).join(" ") || x.guest;
export const nightText = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;
export const dates = (x: Pick<Stay, "from" | "to">) => `${x.from} to ${x.to} June`;

export const sleepsHere = (x: Stay, day: number) => x.from <= day && x.to > day;
export const freeRooms = (all: Stay[], day: number) =>
  rooms.filter((r) => !all.some((x) => x.room === r.id && sleepsHere(x, day)));
/** The guest who still has to leave the room today. */
export const stillIn = (all: Stay[], room: number) =>
  all.find((x) => x.room === room && x.state === "in" && x.to <= TODAY);
/** How many nights from tonight until the next booking of a room. */
export const nightsFree = (all: Stay[], room: number) =>
  Math.min(
    14,
    ...all
      .filter((x) => x.room === room && x.from >= TODAY && x.state !== "out")
      .map((x) => x.from - TODAY),
  );

/** Why a stay cannot go there, in words for the desk, or nothing when it can. */
export const refusal = (all: Stay[], x: Stay, room: number, from: number) => {
  const to = from + nights(x);
  if (x.state === "in" && from !== x.from)
    return `${surname(x)} is here already, only the room can change.`;
  if (from < TODAY && x.state === "booked") return `${weekday(from)} ${from} June has passed.`;
  const { sleeps } = roomOf(room);
  if (x.people > sleeps)
    return `Room ${room} sleeps ${sleeps}, ${surname(x)} comes with ${x.people}.`;
  // Somebody who is here already only needs the other room from today on.
  const start = x.state === "in" ? TODAY : from;
  const other = all.find((o) => o.id !== x.id && o.room === room && o.from < to && o.to > start);
  return other ? `Room ${room} has ${surname(other)} from ${dates(other)}.` : "";
};
