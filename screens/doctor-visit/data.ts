import type { ImageSource } from "expo-image";

/** The five days that can be booked. */
export const DAYS = [
  { id: "18", short: "Mon", long: "Monday" },
  { id: "19", short: "Tue", long: "Tuesday" },
  { id: "20", short: "Wed", long: "Wednesday" },
  { id: "21", short: "Thu", long: "Thursday" },
  { id: "22", short: "Fri", long: "Friday" },
];
export const MONTH = "May";

export type Doctor = {
  id: string;
  field: string;
  first: string;
  last: string;
  photo: ImageSource;
  speaks: string;
  street: string;
  room: string;
  /** Free hours by day; a day that is missing is full. */
  free: Record<string, string[]>;
};

export const DOCTORS: Doctor[] = [
  {
    id: "vesely",
    field: "Family doctor",
    first: "Hanna",
    last: "Vesely",
    photo: require("./pictures/c1.webp"),
    speaks: "English, Czech",
    street: "Linden Street 18",
    room: "Ground floor, room 2",
    free: { "18": ["8:20", "9:00"], "19": ["10:20", "11:40", "15:00"], "21": ["8:40", "14:20"] },
  },
  {
    id: "obuya",
    field: "Skin",
    first: "Paul",
    last: "Obuya",
    photo: require("./pictures/t2.webp"),
    speaks: "English, French",
    street: "Linden Street 18",
    room: "Second floor, room 11",
    free: {
      "18": ["9:20"],
      "19": ["8:40", "9:20", "11:00", "13:20", "14:40", "16:00"],
      "21": ["10:00", "10:40", "15:20"],
      "22": ["8:40", "12:00"],
    },
  },
  {
    id: "weir",
    field: "Heart",
    first: "Anton",
    last: "Weir",
    photo: require("./pictures/c3.webp"),
    speaks: "English, German",
    street: "Mill Lane 4",
    room: "First floor, room 7",
    free: { "20": ["9:00", "10:30", "13:30"], "22": ["11:00", "14:00"] },
  },
  {
    id: "tan",
    field: "Eyes",
    first: "Lian",
    last: "Tan",
    photo: require("./pictures/c4.webp"),
    speaks: "English, Mandarin",
    street: "Harbour Road 30",
    room: "Third floor, room 31",
    free: { "19": ["12:20", "16:40"], "20": ["8:00", "8:40", "9:20", "15:00"] },
  },
  {
    id: "saab",
    field: "Teeth",
    first: "Karim",
    last: "Saab",
    photo: require("./pictures/c2.webp"),
    speaks: "English, Arabic",
    street: "Mill Lane 4",
    room: "Ground floor, room 1",
    free: { "18": ["13:00", "13:40"], "21": ["9:00", "11:20"], "22": ["15:40"] },
  },
];

export type Slot = { day: string; hour: string };

/** What is booked, by doctor. */
export const VISITS: Record<string, Slot> = { vesely: { day: "19", hour: "10:20" } };

/** What is picked when the doctor page is opened directly. */
export const PICKED = { doctor: "obuya", slot: { day: "19", hour: "11:00" } };

export const BRING = ["Insurance card", "List of your medicines", "Earlier letters or results"];

export const dayOf = (id: string) => DAYS.find((day) => day.id === id);
export const doctorOf = (id: string) => DOCTORS.find((doctor) => doctor.id === id);

/** "Tue 19 May" */
export const shortDay = (id: string) => `${dayOf(id)?.short} ${id} ${MONTH}`;

/** The first day with a free hour. */
export const firstFree = (doctor: Doctor) =>
  DAYS.find((day) => (doctor.free[day.id] ?? []).length > 0)?.id;

const minutes = ({ day, hour }: Slot) => {
  const [h = 0, m = 0] = hour.split(":").map(Number);
  return Number(day) * 1440 + h * 60 + m;
};

/** The doctor whose visit comes first. */
export const nextVisit = (visits: Record<string, Slot>) =>
  Object.entries(visits).sort(([, a], [, b]) => minutes(a) - minutes(b))[0]?.[0];
