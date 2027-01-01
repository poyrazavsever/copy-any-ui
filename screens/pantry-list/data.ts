import type { ImageSource } from "expo-image";

export type Shelf = "fridge" | "freezer" | "cupboard";

export const SHELVES: { id: Shelf; name: string }[] = [
  { id: "fridge", name: "Fridge" },
  { id: "freezer", name: "Freezer" },
  { id: "cupboard", name: "Cupboard" },
];

export type Thing = {
  id: string;
  name: string;
  shelf: Shelf;
  /** Until it should be gone. */
  days: number;
  /** How many you bought, and how many are left. */
  total: number;
  left: number;
  /** Without a picture it is shown as a box, like everything in the freezer. */
  picture?: ImageSource;
  /** What you see through the side of a box. */
  color: string;
};

/** How long a thing keeps after you move it. */
export const KEEPS: Record<Shelf, number> = { fridge: 4, freezer: 90, cupboard: 7 };

/** What is in the kitchen when the app opens. */
export const THINGS: Thing[] = [
  {
    id: "tomato",
    name: "Tomatoes",
    shelf: "fridge",
    days: 1,
    total: 6,
    left: 4,
    picture: require("./pictures/tomato.webp"),
    color: "#E4492F",
  },
  {
    id: "aubergine",
    name: "Aubergines",
    shelf: "fridge",
    days: 2,
    total: 2,
    left: 2,
    picture: require("./pictures/aubergine.webp"),
    color: "#5B2A5E",
  },
  {
    id: "pear",
    name: "Pears",
    shelf: "fridge",
    days: 4,
    total: 4,
    left: 3,
    picture: require("./pictures/pear.webp"),
    color: "#DDBE2C",
  },
  { id: "peas", name: "Peas", shelf: "freezer", days: 60, total: 3, left: 2, color: "#5E9C3E" },
  { id: "cod", name: "Cod", shelf: "freezer", days: 75, total: 4, left: 2, color: "#F7E9DA" },
  {
    id: "apple",
    name: "Apples",
    shelf: "cupboard",
    days: 6,
    total: 5,
    left: 5,
    picture: require("./pictures/apple.webp"),
    color: "#D8562F",
  },
  {
    id: "squash",
    name: "Pumpkins",
    shelf: "cupboard",
    days: 12,
    total: 2,
    left: 2,
    picture: require("./pictures/squash.webp"),
    color: "#F08A24",
  },
  {
    id: "onion",
    name: "Onions",
    shelf: "cupboard",
    days: 16,
    total: 6,
    left: 5,
    picture: require("./pictures/onion.webp"),
    color: "#B8456F",
  },
];

export type Dish = {
  id: string;
  name: string;
  minutes: number;
  picture: ImageSource;
  /** Ids of things in the kitchen. */
  uses: string[];
  /** What is never in this kitchen. */
  buy: string[];
};

export const DISHES: Dish[] = [
  {
    id: "garden",
    name: "Tomato garden salad",
    minutes: 15,
    picture: require("./pictures/garden.webp"),
    uses: ["tomato", "onion"],
    buy: ["Feta", "Cucumber"],
  },
  {
    id: "saffron",
    name: "Saffron vegetables",
    minutes: 35,
    picture: require("./pictures/saffron.webp"),
    uses: ["aubergine", "squash"],
    buy: ["Saffron"],
  },
  {
    id: "cod",
    name: "Cod on peas",
    minutes: 25,
    picture: require("./pictures/cod.webp"),
    uses: ["cod", "peas"],
    buy: ["Sweetcorn"],
  },
];

/** Already on the shopping list. */
export const TO_BUY = ["Sweetcorn"];

export const daysLeft = (days: number) => (days === 1 ? "1 day" : `${days} days`);

export const soonest = (things: Thing[]) => [...things].sort((one, two) => one.days - two.days);
