export type ArtName = "sunrise" | "organ" | "petals" | "leaves";

export type Card = {
  id: string;
  name: string;
  last4: string;
  cents: number;
  /** Card colour, colour of the words on it, and two colours for its picture. */
  fill: string;
  words: string;
  art: ArtName;
  paint: [string, string];
  /** The last three payments, newest first. */
  payments: { id: string; to: string; when: string; cents: number }[];
};

/** The wallet, from the back card to the front one. Amounts are in cents. */
export const CARDS: Card[] = [
  {
    id: "tuppen",
    name: "Tuppen",
    last4: "4417",
    cents: 128460,
    fill: "#FF5436",
    words: "#33070B",
    art: "sunrise",
    paint: ["#FFD9C2", "#8E1220"],
    payments: [
      { id: "a", to: "Corner bakery", when: "Today", cents: 740 },
      { id: "b", to: "Tram, ten rides", when: "Yesterday", cents: 1850 },
      { id: "c", to: "Paint and brushes", when: "Saturday", cents: 4395 },
    ],
  },
  {
    id: "osterly",
    name: "Osterly",
    last4: "0926",
    cents: 41215,
    fill: "#2440D8",
    words: "#FFFFFF",
    art: "organ",
    paint: ["#A9C6FF", "#FFFFFF"],
    payments: [
      { id: "a", to: "Phone bill", when: "Today", cents: 1900 },
      { id: "b", to: "Swimming, two tickets", when: "Sunday", cents: 1160 },
      { id: "c", to: "Bike repair", when: "Friday", cents: 6200 },
    ],
  },
  {
    id: "plovar",
    name: "Plovar",
    last4: "7703",
    cents: 246000,
    fill: "#FFB3D2",
    words: "#4A0A2C",
    art: "petals",
    paint: ["#E3174F", "#FFE9A8"],
    payments: [
      { id: "a", to: "Rent, my half", when: "Monday", cents: 46500 },
      { id: "b", to: "Train to the coast", when: "Sunday", cents: 3480 },
      { id: "c", to: "Dinner for four", when: "Saturday", cents: 9620 },
    ],
  },
  {
    id: "nettlo",
    name: "Nettlo",
    last4: "3158",
    cents: 9635,
    fill: "#0E5C43",
    words: "#F2F7DD",
    art: "leaves",
    paint: ["#BFE36B", "#F4B93A"],
    payments: [
      { id: "a", to: "Market vegetables", when: "Today", cents: 1435 },
      { id: "b", to: "Bag of potting soil", when: "Thursday", cents: 890 },
      { id: "c", to: "Coffee beans", when: "Tuesday", cents: 1250 },
    ],
  },
];

/** 128460 becomes "€1,284.60". */
export function euros(cents: number) {
  const whole = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, ",");
  return `€${whole}.${String(cents % 100).padStart(2, "0")}`;
}
