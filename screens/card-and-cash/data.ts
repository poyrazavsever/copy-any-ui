/** All money is in cents, so sums never drift. */
export const ACCOUNT = { balance: 241860, holder: "Edda Holm", limit: 30000 };

/** A made up card. Show real details only after the phone has checked who is holding it. */
export const CARD = { number: "5210 0000 0000 4410", ends: "4410", until: "09/29", code: "318" };

export type Kind = "food" | "coffee" | "train" | "pay" | "book" | "sent";
export type Entry = {
  id: string;
  name: string;
  when: string;
  cents: number;
  kind: Kind;
  /** Paid with the card, so it counts towards the weekly limit. */
  card?: boolean;
};

export const ENTRIES: Entry[] = [
  { id: "e1", name: "Corner grocer", when: "Today, 17:20", cents: -3820, kind: "food", card: true },
  { id: "e2", name: "Slow Cup", when: "Today, 08:12", cents: -640, kind: "coffee", card: true },
  { id: "e3", name: "Salary", when: "Yesterday", cents: 198000, kind: "pay" },
  { id: "e4", name: "Coast train", when: "Tuesday", cents: -2400, kind: "train", card: true },
  { id: "e5", name: "Paper Lane Books", when: "Monday", cents: -3180, kind: "book", card: true },
];

export const PEOPLE = [
  { id: "tomas", name: "Tomas", letters: "TR" },
  { id: "greta", name: "Greta", letters: "GV" },
  { id: "bilal", name: "Bilal", letters: "BA" },
  { id: "june", name: "June", letters: "JO" },
];

/** 241860 becomes €2,418.60 */
export const money = (cents: number) =>
  `€${(Math.abs(cents) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
