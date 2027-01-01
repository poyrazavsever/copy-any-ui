export type Way = "out" | "back";
export type Airline = "nordvane" | "solvind" | "kestrin" | "lumeira" | "ostra";
export type CityId = "CPH" | "LIS" | "AMS" | "FRA" | "ZRH" | "CDG" | "MAD";

/**
 * Every time in this file is in minutes after midnight on the Copenhagen
 * clock, so that flights can share one axis. `behind` turns it into the time
 * on the wall at the airport.
 */
export const CITIES: Record<CityId, { name: string; behind: number }> = {
  CPH: { name: "Copenhagen", behind: 0 },
  LIS: { name: "Lisbon", behind: 60 },
  AMS: { name: "Amsterdam", behind: 0 },
  FRA: { name: "Frankfurt", behind: 0 },
  ZRH: { name: "Zurich", behind: 0 },
  CDG: { name: "Paris", behind: 0 },
  MAD: { name: "Madrid", behind: 0 },
};

/** Euros for each flight. No number means it cannot be added. */
export const AIRLINES: Record<
  Airline,
  { name: string; code: string; cabin: number; hold: number }
> = {
  nordvane: { name: "Nordvane", code: "NV", cabin: 0, hold: 35 },
  solvind: { name: "Solvind", code: "SV", cabin: 18, hold: 32 },
  kestrin: { name: "Kestrin", code: "KN", cabin: 0, hold: 40 },
  lumeira: { name: "Lumeira", code: "LU", cabin: 0, hold: 0 },
  ostra: { name: "Ostra Air", code: "OA", cabin: 22, hold: 38 },
};

export type Leg = { from: CityId; to: CityId; start: number; end: number };
export type Flight = {
  id: string;
  airline: Airline;
  number: number;
  legs: Leg[];
  price: number;
};

const minutes = (clock: string) => {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
};

/** "CPH 06:00 07:30 AMS 08:25 11:20 LIS", all on the Copenhagen clock. */
const route = (text: string): Leg[] => {
  const t = text.split(" ");
  const legs: Leg[] = [];
  for (let i = 0; i + 3 < t.length; i += 3)
    legs.push({
      from: t[i] as CityId,
      start: minutes(t[i + 1]),
      end: minutes(t[i + 2]),
      to: t[i + 3] as CityId,
    });
  return legs;
};

const BASE: Record<Way, [Airline, number, string][]> = {
  out: [
    ["nordvane", 189, "CPH 06:10 10:10 LIS"],
    ["solvind", 164, "CPH 07:05 11:10 LIS"],
    ["kestrin", 142, "CPH 06:00 07:30 AMS 08:25 11:20 LIS"],
    ["lumeira", 212, "CPH 09:40 13:40 LIS"],
    ["ostra", 151, "CPH 07:40 09:10 FRA 10:05 13:05 LIS"],
    ["kestrin", 138, "CPH 08:35 10:25 ZRH 11:30 14:20 LIS"],
    ["nordvane", 176, "CPH 11:55 15:55 LIS"],
    ["solvind", 119, "CPH 10:20 13:40 MAD 14:50 16:10 LIS"],
    ["ostra", 133, "CPH 12:30 14:25 CDG 15:20 17:55 LIS"],
    ["lumeira", 198, "CPH 14:15 18:15 LIS"],
    ["kestrin", 97, "CPH 13:10 14:40 AMS 17:20 20:15 LIS"],
    ["nordvane", 88, "CPH 09:15 10:45 AMS 12:30 15:05 MAD 17:40 19:00 LIS"],
    ["solvind", 145, "CPH 16:50 20:55 LIS"],
    ["ostra", 109, "CPH 17:25 18:55 FRA 20:10 23:10 LIS"],
    ["nordvane", 129, "CPH 18:40 22:40 LIS"],
    ["kestrin", 84, "CPH 14:00 15:50 ZRH 17:00 19:20 MAD 20:30 21:50 LIS"],
  ],
  back: [
    ["nordvane", 171, "LIS 07:05 10:50 CPH"],
    ["lumeira", 205, "LIS 09:30 13:15 CPH"],
    ["kestrin", 126, "LIS 08:00 10:55 AMS 12:05 13:30 CPH"],
    ["solvind", 139, "LIS 12:10 15:55 CPH"],
    ["ostra", 118, "LIS 11:20 14:20 FRA 15:30 17:00 CPH"],
    ["nordvane", 158, "LIS 15:20 19:05 CPH"],
    ["kestrin", 93, "LIS 13:45 16:30 ZRH 18:20 20:10 CPH"],
    ["solvind", 102, "LIS 16:00 17:15 MAD 18:40 21:55 CPH"],
    ["lumeira", 184, "LIS 18:30 22:15 CPH"],
    ["ostra", 111, "LIS 19:50 23:35 CPH"],
  ],
};

export type Day = { date: number; name: string; share: number };

/** Days in May 2027 with what they cost against the day you searched. */
export const DAYS: Record<Way, Day[]> = {
  out: [
    { date: 11, name: "Tue", share: 0.82 },
    { date: 12, name: "Wed", share: 0.86 },
    { date: 13, name: "Thu", share: 1.12 },
    { date: 14, name: "Fri", share: 1 },
    { date: 15, name: "Sat", share: 1.21 },
    { date: 16, name: "Sun", share: 0.94 },
  ],
  back: [
    { date: 17, name: "Mon", share: 1 },
    { date: 18, name: "Tue", share: 0.78 },
    { date: 19, name: "Wed", share: 0.84 },
    { date: 20, name: "Thu", share: 1.08 },
    { date: 21, name: "Fri", share: 1.32 },
    { date: 22, name: "Sat", share: 1.16 },
  ],
};
export const SEARCHED: Record<Way, number> = { out: 14, back: 17 };
export const ENDS: Record<Way, [CityId, CityId]> = {
  out: ["CPH", "LIS"],
  back: ["LIS", "CPH"],
};

/** All flights of one day. Other days have a few less and other prices. */
export function flightsOn(way: Way, date: number): Flight[] {
  const day = DAYS[way].find((d) => d.date === date) as Day;
  return BASE[way]
    .map(([airline, price, text], i) => ({
      id: `${way}-${date}-${i}`,
      airline,
      number: 210 + i * 7 + (way === "back" ? 1 : 0),
      legs: route(text),
      price: Math.round(price * day.share),
    }))
    .filter((_, i) => day.share === 1 || (i + date) % 5 > 0);
}

export const cheapestOn = (way: Way, date: number) =>
  Math.min(...flightsOn(way, date).map((f) => f.price));

export const startOf = (f: Flight) => f.legs[0].start;
export const endOf = (f: Flight) => f.legs[f.legs.length - 1].end;
export const lengthOf = (f: Flight) => endOf(f) - startOf(f);

/** What the clock in a city shows. */
export const clock = (time: number, city: CityId) => {
  const t = time - CITIES[city].behind;
  const h = Math.floor(t / 60);
  return `${String(h).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
export const hours = (n: number) =>
  `${Math.floor(n / 60)} h${n % 60 ? ` ${String(n % 60).padStart(2, "0")}` : ""}`;
export const euros = (n: number) => `€${n.toLocaleString("en-GB")}`;

export const OPENS = 5 * 60;
export const CLOSES = 24 * 60;
export const share = (time: number) => `${(((time - OPENS) / (CLOSES - OPENS)) * 100).toFixed(3)}%`;
