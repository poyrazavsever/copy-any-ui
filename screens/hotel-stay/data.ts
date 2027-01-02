import type { ImageSource } from "expo-image";

export type PlaceId = "bar" | "lounge" | "hall" | "lake";
export type CheckOut = { time: string; cents: number; bus: string };
type Line = { what: string; note: string; cents: number };
type Place = {
  id: PlaceId;
  name: string;
  hours: string;
  picture: ImageSource;
  /** The one thing to book here. */
  offer: { what: string; when: string; cents: number };
};

/** One stay in one small hotel. Replace all of it with your own; money is in cents. */
export const STAY = {
  hotel: "Hotel Ostrel",
  room: "Room 14",
  floor: "second floor",
  nightsLeft: "Two nights left",
  leaves: "Thursday",
  picture: require("./pictures/bed.webp") as ImageSource,
  breakfast: ["7:00", "7:30", "8:00", "8:30", "9:00", "9:30", "10:00"],
  /** Times to leave. The late one costs extra; the bus stops at the gate. */
  checkOut: [
    { time: "9:00", cents: 0, bus: "9:20" },
    { time: "11:00", cents: 0, bus: "11:20" },
    { time: "13:00", cents: 3000, bus: "13:20" },
  ] as CheckOut[],
};

export const PLACES: Place[] = [
  {
    id: "bar",
    name: "The bar",
    hours: "16:00 to 24:00",
    picture: require("./pictures/bar.webp"),
    offer: { what: "Two seats by the window", when: "Tonight, 20:00", cents: 0 },
  },
  {
    id: "lounge",
    name: "The lounge",
    hours: "7:00 to 22:00",
    picture: require("./pictures/lounge.webp"),
    offer: { what: "Afternoon tea for two", when: "Tomorrow, 16:00", cents: 2400 },
  },
  {
    id: "hall",
    name: "The hall",
    hours: "Always open",
    picture: require("./pictures/hall.webp"),
    offer: { what: "House tour for two", when: "Tomorrow, 11:30", cents: 1200 },
  },
  {
    id: "lake",
    name: "The lake",
    hours: "7:00 to 20:00",
    picture: require("./pictures/lake.webp"),
    offer: { what: "Rowing boat, one hour", when: "Tomorrow, 17:30", cents: 1800 },
  },
];

/** What is on the bill whatever you book. */
const FIXED: Line[] = [
  { what: "Four nights", note: "€140 a night", cents: 56000 },
  { what: "City tax", note: "Two guests, €2.50 each a night", cents: 2000 },
  { what: "Bar", note: "Monday evening", cents: 2350 },
];

/** Every line of the bill: the stay, then what you booked, then a late check out. */
export function billLines(booked: PlaceId[], out: CheckOut): Line[] {
  const extras = PLACES.filter((place) => booked.includes(place.id) && place.offer.cents > 0);
  return [
    ...FIXED,
    ...extras.map(({ offer }) => ({ what: offer.what, note: offer.when, cents: offer.cents })),
    ...(out.cents ? [{ what: "Late check out", note: `Until ${out.time}`, cents: out.cents }] : []),
  ];
}

export const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`;
