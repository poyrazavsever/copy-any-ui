import { colors } from "./theme";

export const SALON = {
  name: "Saltgrass",
  line: "Hair and baths, right behind the dunes",
  picture: require("./pictures/room.webp"),
};

export type Service = { id: string; name: string; minutes: number; price: number };

export const SERVICES: Service[] = [
  { id: "cut", name: "Cut and finish", minutes: 45, price: 48 },
  { id: "bath", name: "Bath with a sea view", minutes: 40, price: 36 },
  { id: "massage", name: "Head massage", minutes: 20, price: 22 },
  { id: "colour", name: "Colour, roots to ends", minutes: 90, price: 85 },
  { id: "beard", name: "Beard trim", minutes: 15, price: 16 },
];

export const DAYS = [
  { short: "Tue", name: "Tuesday", date: 4 },
  { short: "Wed", name: "Wednesday", date: 5 },
  { short: "Thu", name: "Thursday", date: 6 },
  { short: "Fri", name: "Friday", date: 7 },
  { short: "Sat", name: "Saturday", date: 8 },
];
export const MONTH = "May";

export type Person = {
  id: string;
  name: string;
  line: string;
  picture: number;
  /** Width divided by height, and where the face is from left to right. */
  shape: number;
  face: number;
  ground: string;
  /** Free hours, one list for each of DAYS. */
  free: string[][];
};

export const PEOPLE: Person[] = [
  {
    id: "jun",
    name: "Jun",
    line: "Short cuts and clean lines",
    picture: require("./pictures/b.webp"),
    shape: 400 / 379,
    face: 0.48,
    ground: colors.pink,
    free: [["9:30", "14:00"], [], ["10:00", "13:15", "16:30"], ["9:00", "11:45"], ["12:30"]],
  },
  {
    id: "samir",
    name: "Samir",
    line: "Curls, beards and scissors only",
    picture: require("./pictures/c.webp"),
    shape: 352 / 385,
    face: 0.41,
    ground: colors.rose,
    free: [["11:00"], ["9:15", "12:00", "15:45"], ["14:30"], [], ["9:00", "10:30", "13:00"]],
  },
  {
    id: "anika",
    name: "Anika",
    line: "Colour and long hair",
    picture: require("./pictures/d.webp"),
    shape: 400 / 371,
    face: 0.49,
    ground: colors.pink,
    free: [
      [],
      ["10:00", "13:30"],
      ["9:30", "11:30", "15:00"],
      ["10:15", "14:45", "17:00"],
      ["9:45"],
    ],
  },
];

export type Booking = {
  services: string[];
  person: string;
  /** Place in DAYS. */
  day: number;
  hour?: string;
};

export const SAMPLE: Booking = {
  services: ["cut", "massage"],
  person: "anika",
  day: 2,
  hour: "11:30",
};

export const servicesOf = (ids: string[]) => SERVICES.filter((one) => ids.includes(one.id));
export const minutesOf = (ids: string[]) =>
  servicesOf(ids).reduce((sum, one) => sum + one.minutes, 0);
export const priceOf = (ids: string[]) =>
  `€${servicesOf(ids).reduce((sum, one) => sum + one.price, 0)}`;

/** 65 is "1 h 5 min". */
export function time(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ") || "0 min";
}

/** The hour somebody is done: "11:30" and 65 minutes is "12:35". */
export function endOf(hour: string, minutes: number) {
  const [h = 0, m = 0] = hour.split(":").map(Number);
  const end = h * 60 + m + minutes;
  return `${Math.floor(end / 60)}:${String(end % 60).padStart(2, "0")}`;
}
