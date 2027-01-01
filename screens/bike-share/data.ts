export type Station = {
  id: string;
  name: string;
  bikes: number;
  /** Empty places to leave a bike. */
  docks: number;
  /** Minutes on foot from where you are. */
  walk: number;
  /** Where it stands on the map, from 0 to 1. */
  x: number;
  y: number;
};

export const STATIONS: Station[] = [
  { id: "tannery", name: "Tannery", bikes: 5, docks: 9, walk: 7, x: 0.15, y: 0.5 },
  { id: "harbour", name: "Harbour Steps", bikes: 3, docks: 14, walk: 9, x: 0.68, y: 0.48 },
  { id: "mill", name: "Mill Bridge", bikes: 12, docks: 4, walk: 3, x: 0.4, y: 0.72 },
  { id: "lido", name: "Lido", bikes: 16, docks: 2, walk: 6, x: 0.86, y: 0.84 },
  { id: "market", name: "Old Market", bikes: 1, docks: 11, walk: 5, x: 0.14, y: 0.93 },
];

/** The station that is open first, and where the sample ride ends. */
export const FIRST = "mill";

/** Near you while you ride. */
export const NEAR_DOCKS = [
  { id: "harbour", ride: 2 },
  { id: "tannery", ride: 4 },
  { id: "market", ride: 6 },
];

export const BIKE = "Bike 2071";

/** The first half hour is in the start price. */
export const FREE = 30;
const START = 100;
const MINUTE = 15;

/** Minutes of the sample ride when a page is opened directly. */
export const RIDDEN = 18;

export const priceAt = (minutes: number) => START + Math.max(0, minutes - FREE) * MINUTE;
export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const km = (minutes: number) => `${(minutes * 0.19).toFixed(1)} km`;
export const station = (id: string) => STATIONS.find((one) => one.id === id);
