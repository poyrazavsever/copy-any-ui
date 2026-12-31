export type Stop = { place: string; when: string };
export type Parcel = {
  id: string;
  name: string;
  /** Width, height and depth in centimetres. The drawings on the first page keep these sizes. */
  size: [number, number, number];
  /** Where it is now, in words. */
  where: string;
  day: string;
  hours: string;
  /** From the sender to your door. The last one still lies ahead. */
  stops: Stop[];
  /** Index of the stop where it is now. */
  now: number;
};

/** Four sample parcels, the next one to arrive first. */
export const PARCELS: Parcel[] = [
  {
    id: "lamp",
    name: "Floor lamp",
    size: [36, 60, 36],
    where: "In the van, six stops away",
    day: "Today",
    hours: "14 to 15",
    stops: [
      { place: "Packed at the workshop", when: "Monday, 16:20" },
      { place: "Loaded on the lorry", when: "Tuesday, 6:05" },
      { place: "Sorted in the big hall", when: "Wednesday, 23:40" },
      { place: "In the van, six stops away", when: "Now" },
      { place: "At your door", when: "Today, 14 to 15" },
    ],
    now: 3,
  },
  {
    id: "boots",
    name: "Rain boots",
    size: [38, 14, 30],
    where: "Asleep in the hall in your town",
    day: "Tomorrow",
    hours: "9 to 11",
    stops: [
      { place: "Packed at the shop", when: "Tuesday, 11:15" },
      { place: "On the night train", when: "Wednesday, 21:30" },
      { place: "In the hall in your town", when: "Now" },
      { place: "In the van", when: "Tomorrow, 7:30" },
      { place: "At your door", when: "Tomorrow, 9 to 11" },
    ],
    now: 2,
  },
  {
    id: "book",
    name: "Bird book",
    size: [26, 5, 19],
    where: "On the ferry since this morning",
    day: "Saturday",
    hours: "10 to 12",
    stops: [
      { place: "Handed in by the sender", when: "Wednesday, 17:50" },
      { place: "On the ferry", when: "Now" },
      { place: "Through the big hall", when: "Friday night" },
      { place: "In the van", when: "Saturday, 8:00" },
      { place: "At your door", when: "Saturday, 10 to 12" },
    ],
    now: 1,
  },
  {
    id: "ring",
    name: "Repaired ring",
    size: [10, 7, 10],
    where: "Packed, waiting to be picked up",
    day: "Monday",
    hours: "13 to 15",
    stops: [
      { place: "Packed at the goldsmith", when: "Now" },
      { place: "Picked up", when: "Tonight" },
      { place: "Through the big hall", when: "Friday night" },
      { place: "In the van", when: "Monday, 11:00" },
      { place: "At your door", when: "Monday, 13 to 15" },
    ],
    now: 0,
  },
];

export type Taker = {
  id: string;
  name: string;
  detail: string;
  /** Written on the last stop of the way. */
  end: string;
  /** Not needed when you open the door yourself. */
  code?: string;
  codeNote: string;
};

export const TAKERS: Taker[] = [
  {
    id: "nora",
    name: "Nora next door",
    detail: "Number 14, home all day",
    end: "With Nora next door",
    code: "4719",
    codeNote: "Nora tells the driver this code.",
  },
  {
    id: "kiosk",
    name: "Corner kiosk",
    detail: "Mill Lane 3, open until 20:00",
    end: "At the corner kiosk",
    code: "8052",
    codeNote: "Show this code at the counter.",
  },
  {
    id: "me",
    name: "I open the door",
    detail: "The driver rings twice",
    end: "At your door",
    codeNote: "No code needed, just the door.",
  },
];

/** The days you can move a parcel to, besides the one it is planned for. */
export const OTHER_DAYS = ["Tuesday", "Wednesday"];

export type Handover = { taker: string; day: string };
export const FIRST_IDEA = "nora";
