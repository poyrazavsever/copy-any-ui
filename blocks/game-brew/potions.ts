/* What is on the shelf and what is in the book. Three essences: wild, bloom, ember. */

export type Mix = readonly [wild: number, bloom: number, ember: number];

export const essences = ["wild", "bloom", "ember"] as const;

export type Ingredient = { id: string; name: string; gives: Mix; stock: number };

/** The strong ones give three parts, the small ones a single part for fine work. */
export const ingredients: Ingredient[] = [
  { id: "moonfern", name: "Moonfern", gives: [3, 0, 0], stock: 4 },
  { id: "frogmoss", name: "Frog moss", gives: [1, 0, 0], stock: 6 },
  { id: "thistle", name: "Tattle thistle", gives: [2, 1, 0], stock: 3 },
  { id: "sulkbell", name: "Sulkbell", gives: [1, 2, 0], stock: 3 },
  { id: "blushcap", name: "Blushcap", gives: [0, 3, 0], stock: 4 },
  { id: "winkberry", name: "Winkberry", gives: [0, 1, 0], stock: 6 },
  { id: "snapplum", name: "Snap plum", gives: [0, 2, 1], stock: 3 },
  { id: "cinderpear", name: "Cinder pear", gives: [0, 1, 2], stock: 3 },
  { id: "lanternroot", name: "Lanternroot", gives: [0, 0, 3], stock: 4 },
  { id: "huskseed", name: "Huskseed", gives: [0, 0, 1], stock: 6 },
  { id: "owlnut", name: "Owlnut", gives: [1, 0, 2], stock: 3 },
  { id: "hushpod", name: "Hush pod", gives: [2, 0, 1], stock: 3 },
];

export type Potion = {
  id: string;
  name: string;
  does: string;
  parts: Mix;
  /** The heat it wants, in degrees of the still, from and to. */
  heat: readonly [number, number];
  /** Shown in place of the recipe until somebody has brewed it. */
  rumour?: string;
};

export const potions: Potion[] = [
  {
    id: "frog",
    name: "Frog Talk",
    does: "Frogs will answer you. Mostly about rain.",
    parts: [3, 1, 0],
    heat: [28, 44],
  },
  {
    id: "landing",
    name: "Soft Landing",
    does: "Fall off any roof, once.",
    parts: [1, 3, 0],
    heat: [46, 62],
  },
  {
    id: "soup",
    name: "Brave Soup",
    does: "For the walk home past the big dog.",
    parts: [0, 3, 1],
    heat: [64, 80],
  },
  {
    id: "night",
    name: "Night Eyes",
    does: "See in the dark until breakfast.",
    parts: [0, 1, 3],
    heat: [74, 90],
  },
  {
    id: "clock",
    name: "Slow Clock",
    does: "Makes one afternoon twice as long.",
    parts: [1, 0, 3],
    heat: [34, 50],
  },
  {
    id: "breath",
    name: "Long Breath",
    does: "Twenty minutes under water, no gills.",
    parts: [3, 0, 1],
    heat: [52, 68],
  },
  {
    id: "share",
    name: "Fair Share",
    does: "Cuts any cake exactly even.",
    parts: [1, 1, 1],
    heat: [40, 56],
    rumour: "The same of everything, over a gentle fire. My aunt swore by it.",
  },
  {
    id: "thunder",
    name: "Small Thunder",
    does: "One loud clap, pocket size.",
    parts: [0, 1, 1],
    heat: [80, 96],
    rumour: "Half bloom, half ember, and the hottest fire you dare.",
  },
  {
    id: "button",
    name: "Lost Button",
    does: "Whatever you dropped rolls back to you.",
    parts: [1, 1, 0],
    heat: [24, 40],
    rumour: "As much wild as bloom, and barely warm.",
  },
  {
    id: "boots",
    name: "Quiet Boots",
    does: "Not one floorboard will tell on you.",
    parts: [1, 0, 1],
    heat: [58, 74],
    rumour: "Wild and ember, even. If you smell flowers, start again.",
  },
];

export const potionOf = (id: string) => potions.find((p) => p.id === id) as Potion;
export const ingredientOf = (id: string) => ingredients.find((i) => i.id === id) as Ingredient;
