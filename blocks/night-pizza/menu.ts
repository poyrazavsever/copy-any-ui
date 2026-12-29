/** Prices are in pence. Everything on the page is counted from this file. */

export type ToppingId =
  "margherita" | "pepperoni" | "potato" | "courgette" | "mushroom" | "anchovy" | "pineapple";

type Allergen = "Wheat" | "Milk" | "Nuts" | "Fish" | "Mustard";

export type Topping = {
  id: ToppingId;
  name: string;
  about: string;
  contains: Allergen[];
  veggie: boolean;
};

export const ALLERGENS: Allergen[] = ["Wheat", "Milk", "Nuts", "Fish", "Mustard"];

export const TOPPINGS: Topping[] = [
  {
    id: "margherita",
    name: "Margherita",
    about: "Tomato, mozzarella, basil",
    contains: ["Wheat", "Milk"],
    veggie: true,
  },
  {
    id: "pepperoni",
    name: "Pepperoni",
    about: "Pork, crisp at the edge",
    contains: ["Wheat", "Milk", "Mustard"],
    veggie: false,
  },
  {
    id: "potato",
    name: "Potato",
    about: "Sliced thin, with rosemary",
    contains: ["Wheat", "Milk"],
    veggie: true,
  },
  {
    id: "courgette",
    name: "Courgette",
    about: "On basil and almond pesto",
    contains: ["Wheat", "Milk", "Nuts"],
    veggie: true,
  },
  {
    id: "mushroom",
    name: "Mushroom",
    about: "Chestnut, with thyme",
    contains: ["Wheat", "Milk"],
    veggie: true,
  },
  {
    id: "anchovy",
    name: "Anchovy",
    about: "With tomato and olives",
    contains: ["Wheat", "Milk", "Fish"],
    veggie: false,
  },
  {
    id: "pineapple",
    name: "Pineapple",
    about: "With red chilli. We stand by it",
    contains: ["Wheat", "Milk"],
    veggie: true,
  },
];

export type Pie = (ToppingId | null)[];

export const FIRST_PIE: Pie = [
  "margherita",
  "pepperoni",
  "potato",
  "courgette",
  "mushroom",
  "anchovy",
  "pineapple",
  "pepperoni",
];

export const SLICE = 360;
/** This many slices at full price, the rest at half. */
export const FULL_PRICE = 6;

export function bill(count: number) {
  const half = Math.max(0, count - FULL_PRICE);
  const off = half * (SLICE / 2);
  return { full: count - half, half, off, total: count * SLICE - off };
}

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const TRAY = { pence: 4200, squares: 15, each: 2 };

export function trays(people: number) {
  const eaten = people * TRAY.each;
  const count = Math.ceil(eaten / TRAY.squares);
  return { count, eaten, spare: count * TRAY.squares - eaten, total: count * TRAY.pence };
}

/** Hours after noon, so that one in the morning comes after eleven at night. */
export const NIGHT = { open: 17, kitchen: 25, last: 26, clean: 27 };

export const clock = (hour: number) => {
  const minutes = Math.round(hour * 60) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
};

export const PHONE = { text: "01632 960208", href: "tel:+441632960208" };
