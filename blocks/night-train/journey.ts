/* The invented railway: every number the page shows comes from here. */

/** Hours after midnight of the day the train leaves; 26.25 is 2:15 the next morning. */
export type Stop = {
  id: string;
  name: string;
  at: number;
  km: number;
  note: string;
  board: boolean;
};
const at = (h: number, m: number) => h + m / 60;
export const stops: Stop[] = [
  {
    id: "marrowby",
    name: "Marrowby",
    at: at(21, 10),
    km: 0,
    board: true,
    note: "The beds are made when you board. Doors open at 20:40.",
  },
  {
    id: "fennick",
    name: "Fennick",
    at: at(22, 5),
    km: 68,
    board: true,
    note: "The last town with shops open. Dinner is served from here.",
  },
  {
    id: "low-tarn",
    name: "Low Tarn",
    at: at(23, 40),
    km: 187,
    board: true,
    note: "Ten minutes beside the lake. Look left, towards the water.",
  },
  {
    id: "kelderwick",
    name: "Kelderwick",
    at: at(26, 15),
    km: 402,
    board: false,
    note: "We change engines and drivers. You will not notice a thing.",
  },
  {
    id: "saint-orla",
    name: "Saint Orla",
    at: at(29, 50),
    km: 705,
    board: false,
    note: "First light, and fresh bread comes on board.",
  },
  {
    id: "pellmouth",
    name: "Pellmouth",
    at: at(31, 24),
    km: 824,
    board: false,
    note: "End of the line, two hundred steps from the beach.",
  },
];
export const start = stops[0];
export const end = stops[stops.length - 1];

export const clock = (hour: number) => {
  const m = Math.round(hour * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const lasting = (hours: number) => {
  const m = Math.round(hours * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};

export type KindId = "shared" | "pair" | "solo";
export type Kind = {
  id: KindId;
  name: string;
  beds: number;
  price: number;
  what: string;
  has: string[];
};
export const kinds: Kind[] = [
  {
    id: "shared",
    name: "Four berths",
    beds: 4,
    price: 69,
    what: "Two bunks on each side and a curtain for every berth. You share with others, or fill it with friends.",
    has: ["Duvet and pillow", "Reading lamp", "A locker for each berth"],
  },
  {
    id: "pair",
    name: "Two berths",
    beds: 2,
    price: 109,
    what: "One bed above the other, a table by the window and a door that locks. Booked together or for one.",
    has: ["Duvet and pillow", "Washbasin", "Table for two"],
  },
  {
    id: "solo",
    name: "One berth",
    beds: 1,
    price: 169,
    what: "A room of your own, with the bed along the window. You can watch the night lying down.",
    has: ["Wide bed", "Washbasin", "Shower along the corridor"],
  },
];
export const kindOf = (id: KindId) => kinds.find((k) => k.id === id) ?? kinds[0];

/** One sleeping car, from the front door to the back: 4 + 4 + 2 + 2 + 2 + 1 + 1 + 1 = 17 berths. */
export const rooms: { no: number; kind: KindId; taken: number[] }[] = [
  { no: 1, kind: "shared", taken: [1, 2] },
  { no: 2, kind: "shared", taken: [4] },
  { no: 3, kind: "pair", taken: [1, 2] },
  { no: 4, kind: "pair", taken: [] },
  { no: 5, kind: "pair", taken: [2] },
  { no: 6, kind: "solo", taken: [1] },
  { no: 7, kind: "solo", taken: [] },
  { no: 8, kind: "solo", taken: [] },
];
export const berthId = (room: number, bed: number) => `${room}${"abcd"[bed - 1]}`;
export const roomOf = (berth: string) => rooms.find((r) => r.no === Number.parseInt(berth, 10));
export const priceOf = (berth: string) => kindOf(roomOf(berth)?.kind ?? "shared").price;

export type DishId = "soup" | "dumplings" | "trout" | "pears" | "cocoa" | "breakfast";
export const dishes: {
  id: DishId;
  name: string;
  what: string;
  price: number;
  from: string;
  to: string;
}[] = [
  {
    id: "soup",
    name: "Leek and potato soup",
    what: "With rye bread and brown butter",
    price: 9,
    from: "22:05",
    to: "23:30",
  },
  {
    id: "dumplings",
    name: "Mushroom dumplings",
    what: "Six of them, with dill and sour cream",
    price: 14,
    from: "22:05",
    to: "23:30",
  },
  {
    id: "trout",
    name: "Smoked trout",
    what: "Warm potatoes, cucumber, horseradish",
    price: 17,
    from: "22:05",
    to: "23:30",
  },
  {
    id: "pears",
    name: "Baked pear",
    what: "Hazelnuts and a spoon of cold cream",
    price: 8,
    from: "22:05",
    to: "23:30",
  },
  {
    id: "cocoa",
    name: "Night cocoa",
    what: "Brought to your berth in a lidded cup",
    price: 5,
    from: "22:05",
    to: "01:00",
  },
  {
    id: "breakfast",
    name: "Breakfast in bed",
    what: "Saint Orla bread, butter, jam, coffee or tea",
    price: 12,
    from: "06:00",
    to: "07:10",
  },
];

/** The example month: March 2027. The train leaves every evening but Saturday. */
export const month = { name: "March", year: 2027, days: 31, first: 0 };
export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const weekday = (day: number) => (day - 1 + month.first) % 7;
export const runs = (day: number) => weekday(day) !== 5;
export const dayName = (day: number) => `${weekdays[weekday(day)]} ${day} ${month.name}`;

export type Trip = {
  from: string;
  day: number;
  berths: string[];
  dishes: Partial<Record<DishId, number>>;
};
export const total = (t: Trip) =>
  t.berths.reduce((s, b) => s + priceOf(b), 0) +
  dishes.reduce((s, d) => s + d.price * (t.dishes[d.id] ?? 0), 0);
