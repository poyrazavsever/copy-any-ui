/** `zone` is the name in the time zone database; the offsets come from the phone, summer time included. */
export type City = { id: string; city: string; zone: string; lat: number; lon: number };
/** Someone in a city. Without a name the city stands for them. */
export type Place = City & { who: string; home?: boolean };

/** Replace with `Date.now()` from a timer. Here: Saturday 27 March 2027, 10:20 in Lisbon, a day before Europe changes its clocks. */
export const NOW = Date.UTC(2027, 2, 27, 10, 20);

/** Nobody wants a call outside these hours, in their own time. */
export const AWAKE = { from: 8 * 60, to: 22 * 60 };

/** This many places fit on the clock. */
export const ON_CLOCK = 4;

export const CITIES: City[] = [
  { id: "adelaide", city: "Adelaide", zone: "Australia/Adelaide", lat: -34.93, lon: 138.6 },
  { id: "auckland", city: "Auckland", zone: "Pacific/Auckland", lat: -36.85, lon: 174.76 },
  { id: "berlin", city: "Berlin", zone: "Europe/Berlin", lat: 52.52, lon: 13.4 },
  { id: "capetown", city: "Cape Town", zone: "Africa/Johannesburg", lat: -33.92, lon: 18.42 },
  { id: "denver", city: "Denver", zone: "America/Denver", lat: 39.74, lon: -104.99 },
  { id: "honolulu", city: "Honolulu", zone: "Pacific/Honolulu", lat: 21.31, lon: -157.86 },
  { id: "kathmandu", city: "Kathmandu", zone: "Asia/Kathmandu", lat: 27.72, lon: 85.32 },
  { id: "lisbon", city: "Lisbon", zone: "Europe/Lisbon", lat: 38.72, lon: -9.14 },
  { id: "mumbai", city: "Mumbai", zone: "Asia/Kolkata", lat: 19.08, lon: 72.88 },
  { id: "nairobi", city: "Nairobi", zone: "Africa/Nairobi", lat: -1.29, lon: 36.82 },
  { id: "reykjavik", city: "Reykjavik", zone: "Atlantic/Reykjavik", lat: 64.15, lon: -21.94 },
  { id: "santiago", city: "Santiago", zone: "America/Santiago", lat: -33.45, lon: -70.67 },
  { id: "stjohns", city: "St John's", zone: "America/St_Johns", lat: 47.56, lon: -52.71 },
  { id: "tokyo", city: "Tokyo", zone: "Asia/Tokyo", lat: 35.68, lon: 139.69 },
  { id: "toronto", city: "Toronto", zone: "America/Toronto", lat: 43.65, lon: -79.38 },
  { id: "yangon", city: "Yangon", zone: "Asia/Yangon", lat: 16.84, lon: 96.17 },
];

export function placeIn(id: string, who = "", home = false): Place {
  const city = CITIES.find((one) => one.id === id) ?? CITIES[0];
  return { ...city, who, home };
}

/** Exactly one of them is home. */
export const PLACES: Place[] = [
  placeIn("toronto", "Odile"),
  placeIn("lisbon", "You", true),
  placeIn("nairobi", "Wanjiru"),
  placeIn("mumbai", "Kabir"),
  placeIn("adelaide", "Bram"),
];

export const homeOf = (places: Place[]) => places.find((one) => one.home) ?? places[0];
export const nameOf = ({ who, city }: Place) => who || city;
