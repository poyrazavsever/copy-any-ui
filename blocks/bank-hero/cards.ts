export type CardId = "day" | "away" | "pair";

export type Card = {
  id: CardId;
  name: string;
  /** Who the card is for, shown next to the facts. */
  about: string;
  facts: { label: string; figure: string; note: string }[];
};

export const bank = "Ostley";

export const cards: Card[] = [
  {
    id: "day",
    name: "Day",
    about: "For groceries, buses and bills at home.",
    facts: [
      { label: "Fee", figure: "£0", note: "a month" },
      { label: "Abroad", figure: "1.5%", note: "on each payment" },
      { label: "Cash", figure: "£200", note: "free a month, then 1.5%" },
    ],
  },
  {
    id: "away",
    name: "Away",
    about: "For people who are often somewhere else.",
    facts: [
      { label: "Fee", figure: "£4", note: "a month" },
      { label: "Abroad", figure: "0%", note: "on each payment" },
      { label: "Cash", figure: "£400", note: "free a month, then 1.5%" },
    ],
  },
  {
    id: "pair",
    name: "Pair",
    about: "For two people who share one account.",
    facts: [
      { label: "Fee", figure: "£6", note: "a month for both" },
      { label: "Abroad", figure: "0%", note: "on each payment" },
      { label: "Cash", figure: "£800", note: "free a month, then 1.5%" },
    ],
  },
];

export const firstPick: CardId = "away";
