export type RoomId = "living" | "kitchen" | "bath" | "hall" | "bed" | "study";

export type Room = {
  id: RoomId;
  name: string;
  minutes: number;
  /** Where it lies on the plan, which is 100 wide and 110 high. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Moves the words out of the way of a door, in the same units. */
  indent?: number;
};

export const PLAN = { w: 100, h: 110 };

export const ROOMS: Room[] = [
  { id: "living", name: "Living room", minutes: 45, x: 0, y: 0, w: 58, h: 48 },
  { id: "kitchen", name: "Kitchen", minutes: 40, x: 58, y: 0, w: 42, h: 34 },
  { id: "hall", name: "Hall", minutes: 10, x: 0, y: 48, w: 58, h: 18, indent: 13 },
  { id: "bath", name: "Bathroom", minutes: 35, x: 58, y: 34, w: 42, h: 32 },
  { id: "bed", name: "Bedroom", minutes: 30, x: 0, y: 66, w: 45, h: 44 },
  { id: "study", name: "Study", minutes: 20, x: 45, y: 66, w: 55, h: 44 },
];

/** Euros for one hour, cloths and soap included. */
export const HOUR_PRICE = 24;

export const CLEANER = {
  name: "Ana",
  picture: require("./pictures/ana.webp"),
};

export const HOURS = ["8:00", "10:00", "13:00", "15:30"];

/** The next working days, and the hours that are already taken on each. */
export const DAYS = [
  { short: "Mon", name: "Monday", date: 12, taken: ["8:00", "10:00", "13:00"] },
  { short: "Tue", name: "Tuesday", date: 13, taken: ["8:00"] },
  { short: "Wed", name: "Wednesday", date: 14, taken: ["15:30"] },
  { short: "Thu", name: "Thursday", date: 15, taken: ["8:00", "13:00"] },
  { short: "Fri", name: "Friday", date: 16, taken: [] as string[] },
  { short: "Sat", name: "Saturday", date: 17, taken: ["13:00", "15:30"] },
];

export type Booking = {
  rooms: RoomId[];
  /** Place in DAYS. */
  day: number;
  hour?: string;
  repeat: boolean;
};

export const SAMPLE: Booking = {
  rooms: ["living", "kitchen", "bath"],
  day: 3,
  hour: "10:00",
  repeat: false,
};

export const roomsOf = (ids: RoomId[]) => ROOMS.filter((room) => ids.includes(room.id));
export const minutesOf = (rooms: Room[]) => rooms.reduce((sum, room) => sum + room.minutes, 0);
export const priceOf = (rooms: Room[]) => `€${(minutesOf(rooms) / 60) * HOUR_PRICE}`;

/** 95 is "1 h 35 min". */
export function time(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ") || "0 min";
}
