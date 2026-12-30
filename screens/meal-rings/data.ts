import type { ImageSource } from "expo-image";

export type Meal = {
  id: string;
  when: string;
  name: string;
  photo: ImageSource;
  /** Grams in one portion. */
  protein: number;
  carbs: number;
  fat: number;
};

/** What you ate today. Calories are worked out from the grams. */
export const MEALS: Meal[] = [
  {
    id: "garden",
    when: "Brunch",
    name: "Garden bowl",
    photo: require("./pictures/garden.webp"),
    protein: 14,
    carbs: 38,
    fat: 22,
  },
  {
    id: "salmon",
    when: "Lunch",
    name: "Salmon and quinoa",
    photo: require("./pictures/salmon.webp"),
    protein: 42,
    carbs: 46,
    fat: 28,
  },
  {
    id: "cod",
    when: "Dinner",
    name: "Cod with corn",
    photo: require("./pictures/cod.webp"),
    protein: 38,
    carbs: 34,
    fat: 16,
  },
];
export const DAY_GOAL = 2000;
/** The meal that is open first, and how many portions of each you had. */
export const FIRST = 1;
export const PORTIONS = [1, 1, 1];
export const PORTION = { step: 0.5, min: 0.5, max: 3 };

/** 4 kcal in a gram of protein or carbs, 9 in a gram of fat. */
export const kcal = (meal: Meal, portions: number) =>
  Math.round((meal.protein * 4 + meal.carbs * 4 + meal.fat * 9) * portions);
export const count = (value: number) => value.toLocaleString("en-US");
