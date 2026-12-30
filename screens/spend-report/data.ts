import { colors } from "./theme";

export type CategoryId = "groceries" | "eating" | "around" | "home";
export type Category = { id: CategoryId; name: string; ground: string; words: string };

export const CATEGORIES: Category[] = [
  { id: "groceries", name: "Groceries", ground: colors.navy, words: colors.white },
  { id: "eating", name: "Eating out", ground: colors.butter, words: colors.navy },
  { id: "around", name: "Getting around", ground: colors.white, words: colors.navy },
  { id: "home", name: "Home", ground: colors.blue, words: colors.navy },
];

export const MONTH = { name: "October", days: 31, first: 3 };
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** `first` is the weekday of the 1st, counted from Sunday. */
export const weekday = (day: number) => WEEK[(MONTH.first + day - 1) % 7] ?? "";

export type Payment = { day: number; name: string; cents: number; in: CategoryId };

/** Every payment of the month. All sums on both pages come from this list. */
export const PAYMENTS: Payment[] = [
  { day: 1, name: "Corner shop", cents: 1840, in: "groceries" },
  { day: 2, name: "Bus pass", cents: 3900, in: "around" },
  { day: 3, name: "Noodle bar", cents: 2350, in: "eating" },
  { day: 4, name: "Saturday market", cents: 4620, in: "groceries" },
  { day: 5, name: "Late breakfast", cents: 1680, in: "eating" },
  { day: 7, name: "Corner shop", cents: 1225, in: "groceries" },
  { day: 8, name: "Light bulbs", cents: 1490, in: "home" },
  { day: 10, name: "Pizza for two", cents: 3140, in: "eating" },
  { day: 10, name: "Taxi home", cents: 1420, in: "around" },
  { day: 11, name: "Saturday market", cents: 5135, in: "groceries" },
  { day: 11, name: "Desk lamp", cents: 3400, in: "home" },
  { day: 13, name: "Coffee beans", cents: 1350, in: "groceries" },
  { day: 14, name: "Train to the coast", cents: 4280, in: "around" },
  { day: 14, name: "Fish and chips", cents: 1960, in: "eating" },
  { day: 16, name: "Corner shop", cents: 2210, in: "groceries" },
  { day: 17, name: "Friday curry", cents: 2875, in: "eating" },
  { day: 18, name: "Saturday market", cents: 4890, in: "groceries" },
  { day: 20, name: "Bike repair", cents: 2600, in: "around" },
  { day: 21, name: "Corner shop", cents: 1540, in: "groceries" },
  { day: 23, name: "Lunch with Ana", cents: 2130, in: "eating" },
  { day: 24, name: "Washing powder", cents: 1160, in: "home" },
  { day: 25, name: "Saturday market", cents: 5360, in: "groceries" },
  { day: 25, name: "Two towels", cents: 2800, in: "home" },
  { day: 27, name: "Corner shop", cents: 980, in: "groceries" },
  { day: 28, name: "Soup and bread", cents: 1245, in: "eating" },
  { day: 30, name: "Night bus", cents: 450, in: "around" },
  { day: 31, name: "Birthday dinner", cents: 4270, in: "eating" },
];

export const sum = (payments: Payment[]) =>
  payments.reduce((total, payment) => total + payment.cents, 0);
export const of = (id: CategoryId) => PAYMENTS.filter((payment) => payment.in === id);

/** What each day of the month cost, the 1st at 0. */
export const perDay = (payments: Payment[]) =>
  Array.from({ length: MONTH.days }, (_, i) => sum(payments.filter((p) => p.day === i + 1)));

/** 82355 becomes €823.55 */
export const money = (cents: number) =>
  `€${(cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
