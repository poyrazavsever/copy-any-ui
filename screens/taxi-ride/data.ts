import type { Spot } from "./route";

export type CarKind = "small" | "saloon" | "van";
export type Pay = "cash" | "card";

export type Car = {
  id: CarKind;
  name: string;
  seats: number;
  /** Minutes until it is at your door. */
  away: number;
};

export type Place = {
  id: string;
  name: string;
  street: string;
  /** Minutes in the car. */
  minutes: number;
  /** In cents, for each kind of car. */
  fare: Record<CarKind, number>;
  /** The way there over the drawn map, corner by corner. See map.tsx for the streets. */
  way: Spot[];
};

/** Where you stand and what time it is. Take both from the phone. */
export const HERE = { street: "14 Alder Street", hour: 14, minute: 5 };

export const CARS: Car[] = [
  { id: "small", name: "Small", seats: 3, away: 2 },
  { id: "saloon", name: "Saloon", seats: 4, away: 4 },
  { id: "van", name: "Van", seats: 7, away: 7 },
];

export const DRIVER = {
  name: "Tomas",
  plate: "KR 482 T",
  phone: "+15550104482",
};

const START: Spot = [60, 348];

/** The first three are the ones you go to most. The rest turns up when you type. */
export const PLACES: Place[] = [
  {
    id: "home",
    name: "Home",
    street: "3 Quarry Lane",
    minutes: 14,
    fare: { small: 1120, saloon: 1380, van: 1950 },
    way: [START, [143.9, 346.2], [136.7, 235.4], [280.5, 222], [274.8, 89.4], [350, 84.2]],
  },
  {
    id: "work",
    name: "Work",
    street: "Mill House, 2nd floor",
    minutes: 9,
    fare: { small: 840, saloon: 1040, van: 1490 },
    way: [START, [143.9, 346.2], [127.8, 99.7], [40, 105.8]],
  },
  {
    id: "station",
    name: "Central Station",
    street: "North entrance",
    minutes: 11,
    fare: { small: 960, saloon: 1190, van: 1690 },
    way: [START, [285.8, 342.9], [280.5, 222], [372, 213.5]],
  },
  {
    id: "pool",
    name: "Lido",
    street: "Bridge Road 40",
    minutes: 8,
    fare: { small: 780, saloon: 960, van: 1370 },
    way: [START, [143.9, 346.2], [136.7, 235.4], [30, 245.3]],
  },
  {
    id: "clinic",
    name: "Linden Clinic",
    street: "Gate B",
    minutes: 12,
    fare: { small: 1010, saloon: 1250, van: 1780 },
    way: [START, [285.8, 342.9], [274.8, 89.4], [200, 94.6]],
  },
];

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;

/** The clock, so many minutes from now. */
export const clock = (later: number) => {
  const all = HERE.hour * 60 + HERE.minute + later;
  return `${Math.floor(all / 60) % 24}:${String(all % 60).padStart(2, "0")}`;
};
