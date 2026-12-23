export type CleanId = "regular" | "deep" | "moving";
export type Quote = {
  clean: CleanId;
  beds: number;
  baths: number;
  often: number;
  extras: string[];
};

/** Base price, then per bedroom and per bathroom, in dollars. */
export const CLEANS: Record<
  CleanId,
  {
    name: string;
    short: string;
    base: number;
    bed: number;
    bath: number;
    hours: number;
    jobs: string[];
  }
> = {
  regular: {
    name: "Regular clean",
    short: "Regular",
    base: 58,
    bed: 16,
    bath: 24,
    hours: 1.5,
    jobs: [
      "Dust, then vacuum",
      "Kitchen counters and sink",
      "Bathroom, top to bottom",
      "Bins out, beds made",
    ],
  },
  deep: {
    name: "Deep clean",
    short: "Deep",
    base: 104,
    bed: 26,
    bath: 38,
    hours: 3,
    jobs: [
      "Everything in a regular",
      "Inside the oven and fridge",
      "Skirting boards and doors",
      "Limescale off the taps",
    ],
  },
  moving: {
    name: "Moving out",
    short: "Moving out",
    base: 150,
    bed: 34,
    bath: 48,
    hours: 4.5,
    jobs: [
      "Everything in a deep",
      "Inside every cupboard",
      "Marks off the walls",
      "Photos for your landlord",
    ],
  },
};

export const OFTEN = [
  { name: "Just once", off: 0 },
  { name: "Every two weeks", off: 0.1 },
  { name: "Every week", off: 0.15 },
];

export const EXTRAS = [
  { name: "Inside the fridge", price: 15, inDeep: true },
  { name: "Inside the oven", price: 20, inDeep: true },
  { name: "Wash and fold laundry", price: 20, inDeep: false },
  { name: "Pet hair off the sofa", price: 12, inDeep: false },
];

export const FIRST: Quote = {
  clean: "deep",
  beds: 2,
  baths: 1,
  often: 0,
  extras: ["Pet hair off the sofa"],
};

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Every line of the receipt; the total is their sum and nothing else. */
export function price({ clean, beds, baths, often, extras }: Quote) {
  const { base, bed, bath, hours, short } = CLEANS[clean];
  const lines = [
    { name: `${short} clean`, amount: base },
    { name: count(beds, "bedroom"), amount: beds * bed },
    { name: count(baths, "bathroom"), amount: baths * bath },
  ];
  for (const extra of EXTRAS) {
    if (extras.includes(extra.name) && !(extra.inDeep && clean !== "regular")) {
      lines.push({ name: extra.name, amount: extra.price });
    }
  }
  const off = clean !== "moving" ? OFTEN[often].off : 0;
  const full = lines.reduce((sum, line) => sum + line.amount, 0);
  if (off)
    lines.push({
      name: `${OFTEN[often].name}, ${off * 100}% off`,
      amount: -Math.round(full * off),
    });
  return {
    lines,
    total: lines.reduce((sum, line) => sum + line.amount, 0),
    hours: hours + beds * 0.5 + baths * 0.5,
  };
}
