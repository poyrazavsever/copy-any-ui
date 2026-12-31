/** The floor, drawn on a 1360 x 500 sheet. Desks are 80 x 44, seen from above. */
export type Desk = { id: number; x: number; y: number; chair: "up" | "down"; where: string };

const quiet: Desk[] = [45, 153, 261].flatMap((x, i) => [
  { id: i + 1, x, y: 38, chair: "down" as const, where: "quiet room, at the window" },
  { id: i + 4, x, y: 418, chair: "up" as const, where: "quiet room, garden side" },
]);

const benches: Desk[] = [
  { x: 410, y: 102, id: 7, where: "big room, at the window" },
  { x: 700, y: 102, id: 13, where: "big room, at the window" },
  { x: 410, y: 302, id: 19, where: "big room, by the door" },
  { x: 700, y: 302, id: 25, where: "big room, near the kitchen" },
].flatMap((b) =>
  [0, 1, 2].flatMap((i) => [
    { id: b.id + i, x: b.x + i * 80, y: b.y, chair: "up" as const, where: b.where },
    { id: b.id + i + 3, x: b.x + i * 80, y: b.y + 46, chair: "down" as const, where: b.where },
  ]),
);

export const desks = [...quiet, ...benches].sort((a, b) => a.id - b.id);

export type Room = {
  id: "elm" | "ash";
  name: string;
  seats: number;
  hour: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

export const rooms: Room[] = [
  { id: "elm", name: "Elm", seats: 4, hour: 15, x: 990, y: 25, w: 345, h: 145 },
  { id: "ash", name: "Ash", seats: 8, hour: 24, x: 990, y: 175, w: 345, h: 155 },
];

export type Day = {
  id: string;
  short: string;
  name: string;
  date: number;
  open: number;
  close: number;
  taken: number[];
  rooms: string[];
};

export const days: Day[] = [
  {
    id: "mon",
    short: "Mon",
    name: "Monday",
    date: 3,
    open: 8,
    close: 18,
    taken: [1, 2, 5, 7, 8, 10, 11, 12, 13, 15, 16, 19, 20, 22, 23, 26, 27, 29],
    rooms: ["ash"],
  },
  {
    id: "tue",
    short: "Tue",
    name: "Tuesday",
    date: 4,
    open: 8,
    close: 18,
    taken: [1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 28, 30],
    rooms: [],
  },
  {
    id: "wed",
    short: "Wed",
    name: "Wednesday",
    date: 5,
    open: 8,
    close: 18,
    taken: [2, 3, 5, 7, 9, 10, 13, 14, 17, 18, 20, 21, 22, 25, 27, 28, 30],
    rooms: ["elm"],
  },
  {
    id: "thu",
    short: "Thu",
    name: "Thursday",
    date: 6,
    open: 8,
    close: 18,
    taken: [1, 3, 4, 8, 9, 11, 13, 16, 18, 19, 21, 24, 26, 29],
    rooms: [],
  },
  {
    id: "fri",
    short: "Fri",
    name: "Friday",
    date: 7,
    open: 8,
    close: 18,
    taken: [2, 6, 10, 12, 14, 20, 23, 27],
    rooms: ["ash"],
  },
  {
    id: "sat",
    short: "Sat",
    name: "Saturday",
    date: 8,
    open: 9,
    close: 14,
    taken: [4, 15, 22, 28],
    rooms: [],
  },
];

export const DESK_HOUR = 4;
export const DESK_DAY = 20;

/** A desk is £4 an hour and never more than £20 a day. Rooms are paid by the hour. */
export const price = (room: Room | null, hours: number) =>
  room ? room.hour * hours : Math.min(DESK_HOUR * hours, DESK_DAY);
