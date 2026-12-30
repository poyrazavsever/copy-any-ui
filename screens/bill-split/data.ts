import type { ImageSource } from "expo-image";

/** The bill in cents, already paid by the person holding the phone. */
export const BILL = { cents: 12640, what: "Friday dinner on Juniper Street" };

export type FriendId = "dan" | "rosa" | "tola" | "samir";
export type Friend = { id: FriendId; name: string; picture: ImageSource };

export const FRIENDS: Friend[] = [
  { id: "dan", name: "Dan", picture: require("./pictures/dan.webp") },
  { id: "rosa", name: "Rosa", picture: require("./pictures/rosa.webp") },
  { id: "tola", name: "Tola", picture: require("./pictures/tola.webp") },
  { id: "samir", name: "Samir", picture: require("./pictures/samir.webp") },
];

/** Who already paid you back when the last page opens. */
export const PAID: FriendId[] = ["dan", "rosa"];

/** 12640 becomes €126.40 */
export const money = (cents: number) =>
  `€${(cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

/** "Tola", "Tola and Samir", "Dan, Tola and Samir" */
export function listed(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export const even = (count: number) => Array.from({ length: count }, () => 1 / count);

/** Parts of one into whole cents. What rounding leaves over goes to you, who are first. */
export function toCents(parts: number[]) {
  const cents = parts.map((part) => Math.round(part * BILL.cents));
  const left = BILL.cents - cents.reduce((sum, one) => sum + one, 0);
  return cents.map((one, index) => (index === 0 ? one + left : one));
}

/** Gives one person `to`, and lets the others share the rest the way they shared it before. */
export function rebalance(parts: number[], index: number, to: number, most: number) {
  "worklet";
  const rest = 1 - to;
  const before = 1 - (parts[index] ?? 0);
  const next = parts.map((part, i) => {
    if (i === index) return to;
    return before > 0.0001 ? (part / before) * rest : rest / (parts.length - 1);
  });
  // Nobody goes over the end of the bar: what doesn't fit moves on to those with room.
  for (let round = 0; round < parts.length; round++) {
    let over = 0;
    let room = 0;
    next.forEach((part, i) => {
      if (i === index) return;
      if (part > most) {
        over += part - most;
        next[i] = most;
      } else if (part < most) room++;
    });
    if (over < 0.0001 || room === 0) break;
    next.forEach((part, i) => {
      if (i !== index && part < most) next[i] = part + over / room;
    });
  }
  return next;
}
