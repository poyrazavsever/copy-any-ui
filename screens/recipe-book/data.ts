import type { ImageSource } from "expo-image";

/** The amount is for one person. Without a unit it is counted in pieces. */
export type Ingredient = { name: string; amount: number; unit?: "g" | "ml" | "tbsp" };
export type Step = { text: string; minutes?: number };
export type Dish = {
  id: string;
  name: string;
  minutes: number;
  level: "easy" | "takes some care";
  /** The colour of the page behind the plate. */
  ground: string;
  picture: ImageSource;
  ingredients: Ingredient[];
  steps: Step[];
};

/** Six sample dishes: replace them with your own. */
export const DISHES: Dish[] = [
  {
    id: "salmon",
    name: "Salmon and broccoli",
    minutes: 35,
    level: "easy",
    ground: "#FFD45E",
    picture: require("./pictures/salmon.webp"),
    ingredients: [
      { name: "Salmon fillet", amount: 150, unit: "g" },
      { name: "Broccoli", amount: 0.5 },
      { name: "Sweet potato", amount: 0.5 },
      { name: "Quinoa", amount: 60, unit: "g" },
      { name: "Celery stalks", amount: 1 },
      { name: "Almonds", amount: 15, unit: "g" },
      { name: "Olive oil", amount: 1, unit: "tbsp" },
    ],
    steps: [
      { text: "Heat the oven to 200°. Cut the broccoli and sweet potato small." },
      { text: "Roast the vegetables with half of the oil.", minutes: 15 },
      { text: "Simmer the quinoa with the lid on.", minutes: 12 },
      { text: "Lay the salmon on the vegetables and roast on.", minutes: 10 },
      { text: "Slice the celery, add almonds and parsley. Serve it hot." },
    ],
  },
  {
    id: "clams",
    name: "Clams with wide noodles",
    minutes: 30,
    level: "takes some care",
    ground: "#FF9B7A",
    picture: require("./pictures/clams.webp"),
    ingredients: [
      { name: "Clams and mussels", amount: 250, unit: "g" },
      { name: "Wide noodles", amount: 100, unit: "g" },
      { name: "Tomatoes", amount: 2 },
      { name: "Garlic cloves", amount: 1 },
      { name: "Cream", amount: 40, unit: "ml" },
      { name: "Olive oil", amount: 1, unit: "tbsp" },
    ],
    steps: [
      { text: "Rinse the shells. Throw away any that stay open when you tap them." },
      { text: "Soften the garlic and tomatoes in the oil.", minutes: 8 },
      { text: "Add the shells, close the lid and wait until they open.", minutes: 4 },
      { text: "Boil the noodles until they still have some bite.", minutes: 6 },
      { text: "Stir in the cream and noodles. Eat at once." },
    ],
  },
  {
    id: "garden",
    name: "Garden salad with feta",
    minutes: 15,
    level: "easy",
    ground: "#C7CC74",
    picture: require("./pictures/garden.webp"),
    ingredients: [
      { name: "Lettuce", amount: 0.5 },
      { name: "Feta", amount: 60, unit: "g" },
      { name: "Sweetcorn", amount: 50, unit: "g" },
      { name: "Pomegranate", amount: 0.25 },
      { name: "Cucumber", amount: 0.25 },
      { name: "Small tomatoes", amount: 4 },
      { name: "Olive oil", amount: 1, unit: "tbsp" },
    ],
    steps: [
      { text: "Wash the lettuce and let it drain well.", minutes: 5 },
      { text: "Slice the cucumber. Cut the tomatoes in half." },
      { text: "Knock the seeds out of the pomegranate with a spoon." },
      { text: "Crumble the feta over everything, then add the oil." },
    ],
  },
  {
    id: "cod",
    name: "Cod on peas and corn",
    minutes: 25,
    level: "easy",
    ground: "#F9B24B",
    picture: require("./pictures/cod.webp"),
    ingredients: [
      { name: "Cod with skin", amount: 160, unit: "g" },
      { name: "Peas", amount: 80, unit: "g" },
      { name: "Sweetcorn", amount: 60, unit: "g" },
      { name: "Green beans", amount: 40, unit: "g" },
      { name: "Red onion", amount: 0.5 },
      { name: "Butter", amount: 15, unit: "g" },
    ],
    steps: [
      { text: "Dry the cod well and salt the skin." },
      { text: "Cook peas, corn and beans in salted water.", minutes: 5 },
      { text: "Fry the cod on its skin and leave it alone.", minutes: 6 },
      { text: "Turn it over and take the pan off the heat.", minutes: 2 },
      { text: "Toss the vegetables in butter with the onion. Put the cod on top." },
    ],
  },
  {
    id: "caesar",
    name: "Chicken Caesar salad",
    minutes: 25,
    level: "easy",
    ground: "#FFE48F",
    picture: require("./pictures/caesar.webp"),
    ingredients: [
      { name: "Chicken breast", amount: 140, unit: "g" },
      { name: "Lettuce", amount: 0.5 },
      { name: "Small tomatoes", amount: 4 },
      { name: "Hard cheese", amount: 25, unit: "g" },
      { name: "White bread", amount: 40, unit: "g" },
      { name: "Yoghurt", amount: 50, unit: "g" },
    ],
    steps: [
      { text: "Fry the chicken on both sides until it is cooked through.", minutes: 12 },
      { text: "Let it rest while you cut the bread into cubes.", minutes: 5 },
      { text: "Brown the bread in the same pan.", minutes: 3 },
      { text: "Mix it all with the tomatoes. Shave the cheese on top." },
    ],
  },
  {
    id: "saffron",
    name: "Saffron carrots",
    minutes: 40,
    level: "easy",
    ground: "#F58A66",
    picture: require("./pictures/saffron.webp"),
    ingredients: [
      { name: "Carrots", amount: 3 },
      { name: "Small tomatoes", amount: 5 },
      { name: "Black olives", amount: 8 },
      { name: "Beetroot", amount: 0.5 },
      { name: "Water", amount: 80, unit: "ml" },
      { name: "Olive oil", amount: 1, unit: "tbsp" },
    ],
    steps: [
      { text: "Leave a pinch of saffron in the warm water.", minutes: 10 },
      { text: "Cut the carrots into long strips." },
      { text: "Cook them gently in the oil and saffron water.", minutes: 20 },
      { text: "Add tomatoes and olives near the end.", minutes: 5 },
      { text: "Blend the beetroot and put a few drops around the carrots." },
    ],
  },
];

export const SAMPLE = { people: 2, ticked: ["Quinoa", "Olive oil"] };

const PARTS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

/** 2.5 becomes 2½, 300 with grams becomes 300 g */
export function amountFor({ amount, unit }: Ingredient, people: number) {
  const all = amount * people;
  if (unit) return `${all} ${unit}`;
  const whole = Math.floor(all);
  return `${whole || ""}${PARTS[String(all - whole)] ?? ""}`;
}

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
