export type Kind = "travel" | "bed" | "food" | "other";
/** `tax` is how many percent are already inside the price. */
export const KINDS: { id: Kind; name: string; tax: number }[] = [
  { id: "travel", name: "Travel", tax: 6 },
  { id: "bed", name: "Bed", tax: 12 },
  { id: "food", name: "Food", tax: 12 },
  { id: "other", name: "Other", tax: 25 },
];

export const TRIP = {
  title: "Norrby, Elmsund, Vik",
  dates: "12 to 15 May",
  office: "the office",
  days: [
    { short: "Mon", name: "Monday", date: 12, town: "Norrby" },
    { short: "Tue", name: "Tuesday", date: 13, town: "Norrby" },
    { short: "Wed", name: "Wednesday", date: 14, town: "Elmsund" },
    { short: "Thu", name: "Thursday", date: 15, town: "Vik" },
  ],
};

export type Receipt = {
  id: number;
  /** Short, as it stands on the slip. */
  label: string;
  shop: string;
  day: number;
  kind: Kind;
  /** What is printed on the paper, in cents. */
  items: [name: string, cents: number][];
  /** What counts. Starts as read from the paper and can be corrected. */
  cents: number;
  tax: number;
  /** Paid with your own money, so you get it back. */
  own: boolean;
  /** Known from the card only: the paper has not been snapped yet. */
  missing?: boolean;
};

export const sum = (all: number[]) => all.reduce((a, b) => a + b, 0);
export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
/** The tax inside a price that already has it. */
export const taxIn = (cents: number, percent: number) =>
  Math.round((cents * percent) / (100 + percent));
export const rate = (kind: Kind) => KINDS.find((one) => one.id === kind)?.tax ?? 0;

/** Stands in for your text reader: give it a photo and return what it found on the paper. */
export const read = (paper: Omit<Receipt, "cents" | "tax">): Receipt => {
  const cents = sum(paper.items.map((item) => item[1]));
  return { ...paper, cents, tax: taxIn(cents, rate(paper.kind)) };
};

const paper = (
  id: number,
  day: number,
  label: string,
  shop: string,
  kind: Kind,
  items: Receipt["items"],
  own = false,
) => read({ id, day, label, shop, kind, items, own });

export const RECEIPTS: Receipt[] = [
  paper(1, 0, "Train", "Coast Line", "travel", [["Single to Norrby", 6840]]),
  paper(
    2,
    0,
    "Dinner",
    "The Copper Pot",
    "food",
    [
      ["Dumplings", 1650],
      ["Cider", 550],
    ],
    true,
  ),
  paper(3, 1, "Hotel", "Hotel Linden", "bed", [
    ["One night", 9600],
    ["Breakfast", 1200],
  ]),
  paper(4, 1, "Lunch", "Canteen 9", "food", [["Soup and bread", 1250]], true),
  paper(5, 2, "Train", "Coast Line", "travel", [["Single to Elmsund", 3160]]),
  paper(6, 2, "Hotel", "Pier House", "bed", [["One night", 8400]]),
  paper(7, 3, "Ferry", "Vik Ferries", "travel", [["Crossing", 4280]]),
  { ...paper(8, 3, "Taxi", "Vik Taxi", "travel", [["Harbour to station", 2450]]), missing: true },
];

/** The papers that lie in front of the camera, one after the other. */
export const PAPERS: Receipt[] = [
  paper(0, 2, "Dinner", "Station Grill", "food", [
    ["Fish soup", 1650],
    ["Flatbread", 550],
    ["Sparkling water", 400],
  ]),
  paper(
    0,
    3,
    "Coffee",
    "Kiosk Vik",
    "food",
    [
      ["Coffee", 380],
      ["Cardamom bun", 420],
    ],
    true,
  ),
  paper(
    0,
    1,
    "Paper",
    "Corner Stationer",
    "other",
    [
      ["Notebook", 890],
      ["Two pens", 360],
    ],
    true,
  ),
];
