export type Room = "Kitchen" | "Living room" | "Bedroom" | "Study";
export type Size = "small" | "big";
export type Box = { no: number; room: Room; what: string; kg: number; size: Size };
export type Furniture = { id: FurnitureId; name: string; kg: number; litres: number; high: number };
export type FurnitureId = "washer" | "wardrobe" | "sofa" | "fridge" | "bed" | "table";
/** Inner length and height in metres. Every lorry here is two metres wide inside. */
export type Lorry = { id: string; long: number; high: number };
export type Job = { id: string; what: string; day: number };

/** Replace everything from here on with the real move. */
export const ROOMS: Room[] = ["Kitchen", "Living room", "Bedroom", "Study"];
export const LITRES: Record<Size, number> = { small: 50, big: 100 };
/** A box heavier than this is hard to lift and its floor may give way. */
export const MAX_KG = 20;

const box = (no: number, room: Room, what: string, kg: number, size: Size): Box => ({
  no,
  room,
  what,
  kg,
  size,
});

export const BOXES: Box[] = [
  box(1, "Study", "Novels, A to K", 18, "small"),
  box(2, "Study", "Novels, L to Z", 19, "small"),
  box(3, "Study", "Files and papers", 16, "small"),
  box(4, "Living room", "Records", 20, "small"),
  box(5, "Living room", "Photo albums", 15, "small"),
  box(6, "Bedroom", "Winter coats", 9, "big"),
  box(7, "Kitchen", "Plates and bowls", 17, "small"),
  box(8, "Kitchen", "Glasses, wrapped", 8, "big"),
  box(9, "Living room", "Cushions and throws", 5, "big"),
  box(10, "Kitchen", "Baking tins", 11, "big"),
  box(11, "Bedroom", "Bed linen", 10, "big"),
  box(12, "Bedroom", "Jumpers", 8, "big"),
  box(13, "Study", "Printer and cables", 12, "big"),
  box(14, "Living room", "Lamps and shades", 6, "big"),
  box(15, "Kitchen", "Jars and tins", 18, "small"),
  box(16, "Kitchen", "Mixer and kettle", 13, "big"),
  box(17, "Living room", "Board games", 12, "big"),
  box(18, "Bedroom", "Shoes", 11, "big"),
  box(19, "Study", "Paints and brushes", 7, "small"),
  box(20, "Kitchen", "Cutlery and knives", 14, "small"),
  box(21, "Bedroom", "Towels", 9, "big"),
  box(22, "Living room", "Speakers", 14, "big"),
  box(23, "Kitchen", "Spices and oils", 9, "small"),
];

/** The box that stands open now. */
export const OPEN_BOX: Omit<Box, "no"> = {
  room: "Kitchen",
  what: "Pots, pans and lids",
  kg: 14,
  size: "big",
};

/** `high` is how tall a thing stands in the lorry, in metres; its length follows from the litres. */
export const FURNITURE: Furniture[] = [
  { id: "washer", name: "Washing machine", kg: 72, litres: 400, high: 0.444 },
  { id: "wardrobe", name: "Wardrobe, in parts", kg: 64, litres: 600, high: 1.25 },
  { id: "sofa", name: "Sofa", kg: 58, litres: 1800, high: 0.72 },
  { id: "fridge", name: "Fridge", kg: 55, litres: 800, high: 0.889 },
  { id: "bed", name: "Bed and mattress", kg: 44, litres: 1200, high: 0.48 },
  { id: "table", name: "Table and chairs", kg: 30, litres: 1000, high: 0.4 },
];

export const LORRIES: Lorry[] = [
  { id: "6", long: 2, high: 1.5 },
  { id: "10", long: 2.5, high: 2 },
  { id: "16", long: 4, high: 2 },
];
export const MY_LORRY = "10";

/** Year, month from 0, day. `TODAY` is fixed so the sample never changes; use the real date here. */
const MOVE = Date.UTC(2027, 2, 12);
const TODAY = Date.UTC(2027, 2, 3);

/** `day` counts from moving day: -42 is six weeks before, 1 is the day after. */
export const JOBS: Job[] = [
  { id: "notice", what: "Give notice on the old flat", day: -42 },
  { id: "lorry", what: "Book the lorry", day: -35 },
  { id: "boxes", what: "Get boxes and tape", day: -28 },
  { id: "power", what: "Move the electricity", day: -21 },
  { id: "post", what: "Send the post to the new address", day: -14 },
  { id: "freezer", what: "Eat the freezer empty", day: -7 },
  { id: "fridge", what: "Defrost the fridge", day: -1 },
  { id: "meters", what: "Read both meters", day: 0 },
  { id: "keys", what: "Hand back the old keys", day: 1 },
];
export const DONE = ["notice", "lorry", "boxes", "power"];

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export const daysLeft = Math.round((MOVE - TODAY) / DAY);
export const FIRST_DAY = Math.min(...JOBS.map((job) => job.day));

/** "12 Mar" for a day counted from moving day. */
export function shortDate(day: number) {
  const date = new Date(MOVE + day * DAY);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)}`;
}

/** "Friday 12 March" */
export function longDate(day: number) {
  const date = new Date(MOVE + day * DAY);
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

const many = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** How far a job is from today, in words. */
export function fromToday(day: number) {
  const away = day + daysLeft;
  if (away < 0) return `${many(-away, "day")} late`;
  if (away === 0) return "Today";
  return away === 1 ? "Tomorrow" : `In ${many(away, "day")}`;
}

/** Where a job sits in the move: "6 weeks before", "Moving day", "The day after". */
export function aroundMove(day: number) {
  if (day === 0) return "Moving day";
  if (day > 0) return day === 1 ? "The day after" : `${many(day, "day")} after`;
  return day % 7 === 0 ? `${many(-day / 7, "week")} before` : `${many(-day, "day")} before`;
}
