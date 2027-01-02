export type Code = "EUR" | "CZK" | "PLN" | "HUF";

export type Currency = {
  code: Code;
  name: string;
  country: string;
  symbol: string;
  /** How many of it you get for one euro. All other rates are worked out from these. */
  perEuro: number;
};

/** Sample rates, not real ones. Replace them, and the day, with what your rate service returns. */
export const RATE_DAY = "14 May 2027";

export const CURRENCIES: Currency[] = [
  { code: "EUR", name: "Euro", country: "Home", symbol: "€", perEuro: 1 },
  { code: "CZK", name: "Koruna", country: "Czechia", symbol: "Kč", perEuro: 24.65 },
  { code: "PLN", name: "Złoty", country: "Poland", symbol: "zł", perEuro: 4.25 },
  { code: "HUF", name: "Forint", country: "Hungary", symbol: "Ft", perEuro: 394.4 },
];

export const find = (code: Code) => CURRENCIES.find((one) => one.code === code) ?? CURRENCIES[0];

/** The countries of this trip, in travel order. */
export const LEGS: Code[] = ["CZK", "PLN", "HUF"];

export type Spend = { id: number; leg: Code; what: string; day: string; paid: number };

/** What you paid, in the money of the country. */
export const SPENDS: Spend[] = [
  { id: 1, leg: "CZK", what: "Two nights by the river", day: "Sat 8 May", paid: 2150 },
  { id: 2, leg: "CZK", what: "Tram pass", day: "Sat 8 May", paid: 330 },
  { id: 3, leg: "CZK", what: "Dumplings and soup", day: "Sun 9 May", paid: 268 },
  { id: 4, leg: "CZK", what: "Clock tower", day: "Mon 10 May", paid: 320 },
  { id: 5, leg: "PLN", what: "Room near the market", day: "Tue 11 May", paid: 245 },
  { id: 6, leg: "PLN", what: "Salt mine tour", day: "Wed 12 May", paid: 136 },
  { id: 7, leg: "PLN", what: "Pierogi for two", day: "Wed 12 May", paid: 63 },
  { id: 8, leg: "HUF", what: "Night train bunk", day: "Thu 13 May", paid: 11900 },
  { id: 9, leg: "HUF", what: "Thermal bath", day: "Thu 13 May", paid: 9800 },
  { id: 10, leg: "HUF", what: "Goulash lunch", day: "Fri 14 May", paid: 4200 },
];

/** What the app opens with: a price of 1,250 koruna, and what that is in euros. */
export const FIRST = { top: "EUR", bottom: "CZK", side: "bottom", text: "1250" } as const;
