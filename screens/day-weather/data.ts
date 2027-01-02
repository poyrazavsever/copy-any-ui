import { colors, DARK, DAY, EVENING, MORNING, NIGHT, RAIN } from "./theme";

/** One day of the week: lowest and highest degrees, millimetres of rain, and what a friend would say. */
export type Day = { name: string; low: number; high: number; rain: number; says: string };
export type PlaceId = "valparaiso" | "galway" | "kyoto";
export type Place = {
  id: PlaceId;
  name: string;
  /** The hour it is there now. */
  now: number;
  /** In hours and minutes, local time. */
  sun: { up: [number, number]; down: [number, number] };
  /** One number for each hour from 0 to 23. */
  degrees: number[];
  /** Kilometres an hour. */
  wind: number[];
  /** Millimetres, only for the hours it rains. */
  rain: Record<number, number>;
  /** Each line holds from its hour until the next one. */
  words: { from: number; says: string }[];
  /** Today comes first. */
  week: Day[];
  /** Place in `week` of the best day to be outside. */
  best: number;
};

/** Replace with your forecast. All three show the same moment, Thursday 16 September 2027, 13:00 UTC. */
export const PLACES: Place[] = [
  {
    id: "valparaiso",
    name: "Valparaíso",
    now: 10,
    sun: { up: [7, 44], down: [19, 38] },
    degrees: [
      11, 11, 10, 10, 10, 9, 9, 10, 11, 12, 13, 14, 15, 16, 16, 17, 16, 15, 14, 13, 13, 12, 12, 11,
    ],
    wind: [6, 6, 5, 5, 5, 5, 6, 6, 7, 8, 10, 13, 16, 19, 21, 23, 22, 20, 16, 12, 10, 8, 7, 7],
    rain: {},
    words: [
      { from: 0, says: "Cold, still night. Keep the window shut." },
      { from: 7, says: "A cool start. Wear a jumper." },
      { from: 12, says: "Windy by the water until six." },
      { from: 18, says: "The wind is dropping. Go for a walk." },
      { from: 21, says: "Clear and cold. Take a coat." },
    ],
    best: 1,
    week: [
      { name: "Thursday", low: 9, high: 17, rain: 0, says: "Dry, with a strong wind after lunch." },
      { name: "Friday", low: 10, high: 18, rain: 0, says: "The warmest day, and hardly any wind." },
      { name: "Saturday", low: 10, high: 16, rain: 0, says: "Dry but grey until the evening." },
      { name: "Sunday", low: 11, high: 15, rain: 4, says: "Rain in the morning, dry by two." },
      { name: "Monday", low: 10, high: 14, rain: 9, says: "Wet all day. Stay in if you can." },
      { name: "Tuesday", low: 9, high: 15, rain: 0, says: "Dry again, and still cold." },
      { name: "Wednesday", low: 9, high: 17, rain: 0, says: "Sunny, with wind by the water." },
    ],
  },
  {
    id: "galway",
    name: "Galway",
    now: 14,
    sun: { up: [7, 11], down: [19, 51] },
    degrees: [
      11, 11, 10, 10, 10, 10, 10, 11, 12, 13, 14, 15, 16, 16, 17, 17, 15, 14, 14, 13, 13, 12, 12,
      12,
    ],
    wind: [
      9, 9, 8, 8, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 22, 28, 31, 27, 22, 18, 16, 14, 13,
    ],
    rain: { 16: 1.4, 17: 2.6, 18: 1 },
    words: [
      { from: 0, says: "Dry and quiet. Sleep well." },
      { from: 7, says: "Out after four? Take a jacket." },
      { from: 16, says: "Rain until seven. Hood up." },
      { from: 19, says: "Dry again. Mind the puddles." },
      { from: 22, says: "A calm, dry night." },
    ],
    best: 3,
    week: [
      {
        name: "Thursday",
        low: 10,
        high: 17,
        rain: 5,
        says: "Fine until four, then three wet hours.",
      },
      { name: "Friday", low: 10, high: 15, rain: 8, says: "Rain on and off all day." },
      { name: "Saturday", low: 9, high: 16, rain: 2, says: "One short shower around noon." },
      { name: "Sunday", low: 8, high: 18, rain: 0, says: "Dry all day, and hardly any wind." },
      { name: "Monday", low: 10, high: 19, rain: 0, says: "Warmer, but too windy for a bike." },
      { name: "Tuesday", low: 12, high: 17, rain: 6, says: "Rain from the morning until three." },
      { name: "Wednesday", low: 11, high: 16, rain: 3, says: "A wet start, then it clears." },
    ],
  },
  {
    id: "kyoto",
    name: "Kyoto",
    now: 22,
    sun: { up: [5, 40], down: [18, 4] },
    degrees: [
      24, 24, 23, 23, 23, 22, 23, 24, 26, 27, 29, 30, 30, 31, 31, 30, 29, 28, 27, 26, 25, 24, 24,
      23,
    ],
    wind: [5, 4, 4, 4, 4, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 12, 11, 10, 8, 7, 8, 9, 8, 7],
    rain: { 21: 2.2, 22: 3.1, 23: 1.7 },
    words: [
      { from: 0, says: "A warm night. One sheet is plenty." },
      { from: 5, says: "Go out early, it gets hot by ten." },
      { from: 10, says: "Too hot for the hills. Find shade." },
      { from: 17, says: "Cooling down. Be home by nine." },
      { from: 21, says: "Rain until midnight. Stay in." },
    ],
    best: 3,
    week: [
      { name: "Thursday", low: 22, high: 31, rain: 7, says: "Very hot, then rain from nine." },
      { name: "Friday", low: 22, high: 27, rain: 12, says: "Heavy rain until the evening." },
      { name: "Saturday", low: 21, high: 28, rain: 1, says: "A few drops early, then clouds." },
      { name: "Sunday", low: 20, high: 27, rain: 0, says: "Dry and sunny, and not too hot." },
      { name: "Monday", low: 20, high: 29, rain: 0, says: "Dry. Hot in the afternoon." },
      { name: "Tuesday", low: 21, high: 30, rain: 0, says: "Hot again. Go out early." },
      { name: "Wednesday", low: 22, high: 30, rain: 5, says: "Hot, with a storm at six." },
    ],
  },
];

export const LAST = 23;
export const HOURS = Array.from({ length: LAST + 1 }, (_, hour) => hour);
export const placeOf = (id: PlaceId) => PLACES.find((place) => place.id === id) ?? PLACES[0];
export const clock = (hour: number, minute = 0) => `${hour}:${String(minute).padStart(2, "0")}`;
export const wordsAt = (place: Place, hour: number) =>
  place.words.findLast((line) => line.from <= hour)?.says ?? "";

/** The colour of an hour comes from the sun and the rain of the place. */
export function skyAt(place: Place, hour: number): string {
  const up = hour - place.sun.up[0];
  const down = hour - place.sun.down[0];
  const night = up < 0 || down > 0;
  if (place.rain[hour]) return night ? RAIN.night : RAIN.day;
  const edge = MORNING[up] ?? EVENING[down];
  if (edge) return edge;
  if (night) return NIGHT[Math.min(up < 0 ? hour : LAST - hour, NIGHT.length - 1)];
  const noon = Math.round((place.sun.up[0] + place.sun.down[0]) / 2);
  return DAY[Math.min(Math.abs(hour - noon), DAY.length - 1)];
}
export const inkOn = (sky: string) => (DARK.has(sky) ? colors.light : colors.ink);
