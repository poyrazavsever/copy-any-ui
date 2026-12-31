import type { ImageSource } from "expo-image";

export type PetId = "miso" | "walnut";
export type Shot = { name: string; date: string; next?: boolean };
export type Pet = {
  id: PetId;
  name: string;
  about: string;
  picture: ImageSource;
  /** Width divided by height of the picture. */
  ratio: number;
  /** Kilograms, one for each month in MONTHS. */
  weights: number[];
  /** Newest first; the one that is due next stands on top. */
  shots: Shot[];
};

/** Two sample pets: replace them with your own. */
export const PETS: [Pet, Pet] = [
  {
    id: "miso",
    name: "Miso",
    about: "Cat, 4 years old",
    picture: require("./pictures/cat.webp"),
    ratio: 679 / 781,
    weights: [4.1, 4.1, 4.2, 4.4, 4.5, 4.7, 4.9, 4.9, 4.8, 4.7, 4.6, 4.6],
    shots: [
      { name: "Rabies", date: "12 June 2027", next: true },
      { name: "Cat flu", date: "3 October 2026" },
      { name: "Rabies", date: "14 June 2024" },
      { name: "First course", date: "20 August 2023" },
    ],
  },
  {
    id: "walnut",
    name: "Walnut",
    about: "Dog, 6 years old",
    picture: require("./pictures/dog.webp"),
    ratio: 796 / 900,
    weights: [22.4, 22.6, 22.9, 23.1, 23.0, 23.4, 23.8, 24.1, 23.9, 23.5, 23.2, 23.1],
    shots: [
      { name: "Kennel cough", date: "2 July 2027", next: true },
      { name: "Distemper", date: "11 March 2026" },
      { name: "Rabies", date: "11 March 2025" },
      { name: "First course", date: "5 May 2021" },
    ],
  },
];

/** The last one is this month. */
export const MONTHS = [
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
  "April",
  "May",
];

export const VET = { name: "Dr. Alma Reyes", place: "Garden Street 8" };
export const REASONS = ["Yearly check", "Vaccination", "Not feeling well", "Claws and teeth"];
export const DAYS = [
  { id: "Monday 17 May", short: "Mon", day: 17 },
  { id: "Tuesday 18 May", short: "Tue", day: 18 },
  { id: "Wednesday 19 May", short: "Wed", day: 19 },
  { id: "Thursday 20 May", short: "Thu", day: 20 },
  { id: "Friday 21 May", short: "Fri", day: 21 },
];
export const HOURS = ["9:00", "9:40", "10:20", "14:00", "15:20", "16:40"];
/** Hours somebody else already has. */
export const TAKEN: Record<string, string[]> = {
  "Monday 17 May": ["9:00", "9:40", "14:00"],
  "Tuesday 18 May": ["16:40"],
  "Wednesday 19 May": ["9:40", "15:20"],
  "Thursday 20 May": ["9:00", "10:20", "14:00", "16:40"],
  "Friday 21 May": ["15:20"],
};

export type Visit = { reason: string; day: string; hour: string };
export const FIRST_CHOICE: Visit = {
  reason: "Vaccination",
  day: "Wednesday 19 May",
  hour: "10:20",
};

export const kilos = (weight: number) => `${weight.toFixed(1)} kg`;
