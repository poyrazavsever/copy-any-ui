export type Pass = {
  id: "daylight" | "weekend" | "workshop";
  name: string;
  price: number;
  when: string;
  code: string;
  gets: string[];
};

export const passes: Pass[] = [
  {
    id: "daylight",
    name: "Daylight",
    price: 140,
    when: "Saturday or Sunday",
    code: "1505 2714 0140",
    gets: [
      "One day, you pick which",
      "Every talk in the main hall",
      "Open benches until six",
      "Lunch at the long table",
    ],
  },
  {
    id: "weekend",
    name: "Weekend",
    price: 240,
    when: "Saturday and Sunday",
    code: "1516 2705 0240",
    gets: [
      "Both days, start to finish",
      "Every talk, plus recordings",
      "Open benches until ten",
      "Lunches and Saturday supper",
    ],
  },
  {
    id: "workshop",
    name: "Workshop",
    price: 420,
    when: "Both days, one bench",
    code: "1516 2731 0420",
    gets: [
      "Everything in Weekend",
      "A bench of your own for a day",
      "One workshop, twelve people",
      "Materials, and what you make",
    ],
  },
];

export const tiers = [
  { from: 5, label: "5 to 9 people", off: 10 },
  { from: 10, label: "10 to 19 people", off: 15 },
  { from: 20, label: "20 and up", off: 20 },
];

export const MOST = 40;

/** Price of one ticket when `count` are bought together. */
export function each(price: number, count: number) {
  const tier = tiers.findLast((t) => count >= t.from);
  return (price * (100 - (tier?.off ?? 0))) / 100;
}

export const euro = (n: number) => `€${n.toLocaleString("en-IE")}`;

type Row = {
  what: string;
  note?: string;
  has: [string | boolean, string | boolean, string | boolean];
};

export const rows: { group: string; rows: Row[] }[] = [
  {
    group: "Talks",
    rows: [
      { what: "Main hall, 14 talks", has: ["Your day", "Both days", "Both days"] },
      { what: "Seat kept for you", has: [false, false, true] },
      { what: "Recordings", has: [false, "From June", "From June"] },
    ],
  },
  {
    group: "Hands on",
    rows: [
      { what: "Open benches", has: ["Until 18:00", "Until 22:00", "Until 22:00"] },
      { what: "Workshop, 12 people", has: [false, false, "One, full day"] },
      { what: "Wood, clay and tools", has: ["To borrow", "To borrow", "Yours to keep"] },
    ],
  },
  {
    group: "Around it",
    rows: [
      { what: "Lunch", has: ["1", "2", "2"] },
      { what: "Saturday supper", has: [false, true, true] },
      { what: "Pass it on to a friend", has: [true, true, true] },
    ],
  },
];
