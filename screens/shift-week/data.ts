import type { ImageSource } from "expo-image";

/** Whole hours, 13 is 13:00. */
export type Hours = { from: number; to: number };
export type DayId = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type Day = { id: DayId; name: string; date: number };

/** The week of 6 September 2027. */
export const DAYS: Day[] = [
  { id: "mon", name: "Monday", date: 6 },
  { id: "tue", name: "Tuesday", date: 7 },
  { id: "wed", name: "Wednesday", date: 8 },
  { id: "thu", name: "Thursday", date: 9 },
  { id: "fri", name: "Friday", date: 10 },
  { id: "sat", name: "Saturday", date: 11 },
  { id: "sun", name: "Sunday", date: 12 },
];
export const TODAY = 8;

export type Plan = Partial<Record<DayId, Hours>>;
export const MINE: Plan = {
  mon: { from: 7, to: 13 },
  wed: { from: 7, to: 13 },
  thu: { from: 13, to: 19 },
  sat: { from: 8, to: 16 },
};

export type PersonId = "signe" | "tobias" | "rafi" | "anika";
export type Person = { id: PersonId; name: string; photo: ImageSource; plan: Plan };
export const TEAM: Person[] = [
  {
    id: "signe",
    name: "Signe",
    photo: require("./pictures/t1.webp"),
    plan: { mon: { from: 13, to: 19 }, wed: { from: 7, to: 13 }, thu: { from: 7, to: 13 } },
  },
  {
    id: "tobias",
    name: "Tobias",
    photo: require("./pictures/t2.webp"),
    plan: { tue: { from: 7, to: 13 }, wed: { from: 13, to: 19 }, sat: { from: 8, to: 16 } },
  },
  {
    id: "rafi",
    name: "Rafi",
    photo: require("./pictures/t3.webp"),
    plan: { tue: { from: 13, to: 19 }, wed: { from: 13, to: 19 }, fri: { from: 7, to: 13 } },
  },
  {
    id: "anika",
    name: "Anika",
    photo: require("./pictures/t4.webp"),
    plan: { mon: { from: 7, to: 13 }, fri: { from: 13, to: 19 }, sat: { from: 8, to: 16 } },
  },
];

/** The shift you are giving away, and to whom, when the app opens. */
export const OFFER: { day: DayId; to: PersonId } = { day: "thu", to: "rafi" };

export const hours = ({ from, to }: Hours) => `${from}:00 to ${to}:00`;
