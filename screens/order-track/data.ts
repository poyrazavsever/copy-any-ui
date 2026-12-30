import type { ImageSource } from "expo-image";

export type Food = { id: string; name: string; picture: ImageSource };

export const FOODS: Food[] = [
  { id: "eggs", name: "Eggs", picture: require("./pictures/eggs.webp") },
  { id: "wheat", name: "Wheat", picture: require("./pictures/loaf.webp") },
  { id: "peas", name: "Peas", picture: require("./pictures/bean.webp") },
  { id: "carrot", name: "Carrot", picture: require("./pictures/carrot.webp") },
  { id: "tomato", name: "Tomato", picture: require("./pictures/tomato.webp") },
  { id: "lemon", name: "Lemon", picture: require("./pictures/lemon.webp") },
];

/** The sample: what this person can't eat, and how far the bag is (0 at the shop, 1 at the door). */
export const AVOID = ["eggs", "peas"];
export const PROGRESS = 0.5;

/** The whole ride in minutes, and when it ends. */
export const RIDE = 24;
export const ARRIVES = "12:40";

export const minutesLeft = (progress: number) => Math.round(RIDE * (1 - progress));

/** What the bag is doing from this part of the ride on. */
const STAGES = [
  { from: 0, says: "Leaving the shop" },
  { from: 0.08, says: "Up Harbour Road" },
  { from: 0.42, says: "Over the bridge" },
  { from: 0.62, says: "Along the park" },
  { from: 0.8, says: "Turning into your street" },
];
export const stageAt = (minutes: number) => {
  if (minutes === 0) return "At your door";
  const progress = 1 - minutes / RIDE;
  return STAGES.reduce((now, stage) => (progress >= stage.from ? stage : now)).says;
};

/** Places on the timeline you can jump to. */
export const STOPS = [
  { name: "Shop", at: 0 },
  { name: "Bridge", at: 0.5 },
  { name: "Door", at: 1 },
];

/** "No eggs or peas in the bag" */
export const avoidWords = (ids: string[]) => {
  const names = FOODS.filter((food) => ids.includes(food.id)).map((food) =>
    food.name.toLowerCase(),
  );
  if (names.length === 0) return "Nothing left out of the bag";
  const last = names.pop();
  return `No ${names.length ? `${names.join(", ")} or ${last}` : last} in the bag`;
};
