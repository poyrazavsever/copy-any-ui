/** Points you have before the receipt below is added. */
export const POINTS = 820;

/** Ten points for every euro, so the points of a line are its cents divided by ten. */
export const pointsFor = (cents: number) => Math.round(cents / 10);

export type Receipt = {
  shop: string;
  when: string;
  lines: { name: string; cents: number }[];
};

/** What the camera reads. Each scan takes the next one. */
export const RECEIPTS: Receipt[] = [
  {
    shop: "Pear & Paper",
    when: "Friday, 18:42",
    lines: [
      { name: "Oat milk", cents: 240 },
      { name: "Sourdough", cents: 420 },
      { name: "Tomatoes", cents: 310 },
      { name: "Lemonade", cents: 380 },
      { name: "Basil", cents: 150 },
    ],
  },
  {
    shop: "Mill Street Deli",
    when: "Saturday, 11:05",
    lines: [
      { name: "Flat bread", cents: 350 },
      { name: "Olives", cents: 480 },
      { name: "Soft cheese", cents: 620 },
      { name: "Figs", cents: 390 },
      { name: "Honey", cents: 760 },
    ],
  },
];

export const COFFEE = {
  id: "coffee",
  name: "Iced coffee",
  about: "Any size, any milk",
  points: 900,
  picture: require("./pictures/cup.webp") as number,
};
export const REWARDS = [
  { id: "groceries", name: "€5 off groceries", points: 1500 },
  { id: "cinema", name: "Two cinema tickets", points: 3000 },
];

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
/** 1500 becomes 1,500 */
export const thousands = (value: number) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
