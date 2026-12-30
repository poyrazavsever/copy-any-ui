import type { ImageSource } from "expo-image";

export type StageId = "talking" | "offered" | "signed";
/** The three steps of a deal, and what has to happen to leave each one. */
export const STAGES: { id: StageId; name: string; next: string }[] = [
  { id: "talking", name: "Talking", next: "Send the offer" },
  { id: "offered", name: "Offer sent", next: "Get it signed" },
  { id: "signed", name: "Signed", next: "Send the invoice" },
];

export type ClientId = "anna" | "omar" | "hugh" | "june";
export type Client = {
  id: ClientId;
  name: string;
  company: string;
  photo: ImageSource;
  phone: string;
  mail: string;
  deal: string;
  /** Whole euros. */
  sum: number;
  stage: StageId;
  /** The last step is behind you as well. */
  closed: boolean;
};

export const CLIENTS: Client[] = [
  {
    id: "anna",
    name: "Anna Brandt",
    company: "North Quay Bakery",
    photo: require("./pictures/anna.webp"),
    phone: "+442079460112",
    mail: "anna@example.com",
    deal: "Signs for three shops",
    sum: 12400,
    stage: "offered",
    closed: false,
  },
  {
    id: "omar",
    name: "Omar Saleh",
    company: "Saleh Dental",
    photo: require("./pictures/omar.webp"),
    phone: "+442079460135",
    mail: "omar@example.com",
    deal: "Waiting room",
    sum: 8600,
    stage: "talking",
    closed: false,
  },
  {
    id: "hugh",
    name: "Hugh Pellow",
    company: "Pellow Joinery",
    photo: require("./pictures/hugh.webp"),
    phone: "+442079460158",
    mail: "hugh@example.com",
    deal: "Lettering for two vans",
    sum: 7900,
    stage: "signed",
    closed: false,
  },
  {
    id: "june",
    name: "June Arai",
    company: "Paper Kite Gallery",
    photo: require("./pictures/june.webp"),
    phone: "+442079460171",
    mail: "june@example.com",
    deal: "Exhibition signs",
    sum: 15800,
    stage: "talking",
    closed: false,
  },
];

/** Weekday of the first day, Monday is 0. */
export const MONTH = { name: "April", year: 2027, days: 30, starts: 3 };
export const TODAY = 14;

export type Meeting = { day: number; time: string; client: ClientId; what: string };
export const MEETINGS: Meeting[] = [
  { day: 1, time: "9:00", client: "hugh", what: "Look at the vans" },
  { day: 6, time: "11:00", client: "june", what: "First coffee" },
  { day: 8, time: "14:30", client: "anna", what: "Walk through the shops" },
  { day: 9, time: "10:00", client: "hugh", what: "Sign the papers" },
  { day: 14, time: "10:30", client: "anna", what: "Show the samples" },
  { day: 14, time: "15:00", client: "omar", what: "Measure the walls" },
  { day: 16, time: "9:30", client: "june", what: "Plan the rooms" },
  { day: 20, time: "13:00", client: "hugh", what: "Letter the first van" },
  { day: 22, time: "16:00", client: "omar", what: "Pick the colours" },
  { day: 23, time: "8:45", client: "hugh", what: "Letter the second van" },
  { day: 27, time: "11:30", client: "anna", what: "Fit the first sign" },
  { day: 29, time: "17:00", client: "june", what: "Hang everything" },
];

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekday = (day: number) => WEEKDAYS[(day - 1 + MONTH.starts) % 7] ?? "";

/** 15800 becomes "€15,800" */
export const euros = (sum: number) => `€${String(sum).replace(/\B(?=(\d{3})+$)/g, ",")}`;
