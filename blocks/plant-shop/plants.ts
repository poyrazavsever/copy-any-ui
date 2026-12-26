import type { PotShape } from "./greenhouse";
import type { PlantId } from "./grow";

/* What the shop knows. Prices in pounds, light from 1 (a far corner) to 4 (sun on the leaves),
   water from 0 (forgotten) to 2 (always moist). */

export type Plant = {
  id: PlantId;
  latin: string;
  name: string;
  price: number;
  light: [number, number];
  water: [number, number];
  safe: boolean;
  home: string;
  lightText: string;
  waterText: string;
  petText: string;
  note: string;
};

export const plants: Plant[] = [
  {
    id: "monstera",
    latin: "Monstera deliciosa",
    name: "Swiss cheese plant",
    price: 34,
    light: [2, 3],
    water: [1, 1],
    safe: false,
    home: "Southern Mexico to Panama",
    lightText: "Bright, but out of the midday sun",
    waterText: "When the top few centimetres are dry",
    petText: "Hurts the mouths of cats and dogs",
    note: "New leaves come out whole on a young plant. The slits arrive with age and light.",
  },
  {
    id: "pothos",
    latin: "Epipremnum aureum",
    name: "Golden pothos",
    price: 12,
    light: [1, 3],
    water: [0, 1],
    safe: false,
    home: "Mo'orea, French Polynesia",
    lightText: "Nearly any, brighter keeps the gold",
    waterText: "When the pot feels light",
    petText: "Hurts the mouths of cats and dogs",
    note: "Cut below a node, stand it in a glass of water, and you have two.",
  },
  {
    id: "snake",
    latin: "Dracaena trifasciata",
    name: "Snake plant",
    price: 22,
    light: [1, 4],
    water: [0, 0],
    safe: false,
    home: "Tropical West Africa",
    lightText: "Any, from a dim hall to a sunny sill",
    waterText: "Every two to four weeks, less in winter",
    petText: "Upsets the stomachs of cats and dogs",
    note: "Most books still call it Sansevieria. Botanists moved it in with the dragon trees.",
  },
  {
    id: "fern",
    latin: "Nephrolepis exaltata",
    name: "Boston fern",
    price: 18,
    light: [2, 3],
    water: [1, 2],
    safe: true,
    home: "Tropical America",
    lightText: "Soft light, never direct sun",
    waterText: "Keep the soil moist, never soaked",
    petText: "Safe with cats and dogs",
    note: "It never flowers. The brown dots under old fronds are spores, not a disease.",
  },
  {
    id: "pilea",
    latin: "Pilea peperomioides",
    name: "Pancake plant",
    price: 14,
    light: [3, 3],
    water: [1, 1],
    safe: true,
    home: "Southwest China",
    lightText: "Bright, turn it a little every week",
    waterText: "Once the top half of the soil is dry",
    petText: "Safe with cats and dogs",
    note: "Gives away small plants around its foot. Pass them on, that is how it got here.",
  },
  {
    id: "palm",
    latin: "Chamaedorea elegans",
    name: "Parlour palm",
    price: 16,
    light: [1, 3],
    water: [1, 1],
    safe: true,
    home: "Mexico and Guatemala",
    lightText: "Medium, copes with a dim room",
    waterText: "When the top of the soil is dry",
    petText: "Safe with cats and dogs",
    note: "Grows in the shade of taller trees, so a dull living room feels like home.",
  },
  {
    id: "lily",
    latin: "Spathiphyllum wallisii",
    name: "Peace lily",
    price: 19,
    light: [1, 3],
    water: [1, 2],
    safe: false,
    home: "Colombia and Venezuela",
    lightText: "Copes with shade, flowers in better light",
    waterText: "It bows when thirsty and stands up again",
    petText: "Hurts the mouths of cats and dogs",
    note: "The white part is a leaf. The flowers are the tiny bumps on the spike inside it.",
  },
  {
    id: "aloe",
    latin: "Aloe vera",
    name: "Aloe",
    price: 13,
    light: [3, 4],
    water: [0, 0],
    safe: false,
    home: "The Arabian Peninsula",
    lightText: "As much as you have",
    waterText: "Every two to three weeks, less in winter",
    petText: "Upsets the stomachs of cats and dogs",
    note: "The leaves are full of stored water. Too much from you and they turn to mush.",
  },
];

export const plantOf = (id: PlantId) => plants.find((p) => p.id === id) as Plant;

/** Why a plant would rather stay on its sheet, or nothing if it fits. */
export function trouble(p: Plant, light: number, water: number, pets: boolean) {
  if (pets && !p.safe) return "Not safe for cats and dogs";
  if (light < p.light[0]) return "Too dark for it here";
  if (light > p.light[1]) return "Would scorch here";
  if (water < p.water[0]) return "Would dry out with you";
  if (water > p.water[1]) return "Would drown with you";
  return "";
}

export const pots: { id: PotShape; name: string; price: number; path: string }[] = [
  { id: "tall", name: "Bucket", price: 14, path: "M5 4H35L30.5 34H9.5Z" },
  {
    id: "round",
    name: "Belly",
    price: 18,
    path: "M10 4H30C31 9 37 12 37 21 37 29 32 34 27 34H13C8 34 3 29 3 21 3 12 9 9 10 4Z",
  },
  {
    id: "wide",
    name: "Bowl",
    price: 16,
    path: "M2 5H38C38 17 34 26 27 29V34H13V29C6 26 2 17 2 5Z",
  },
];
export const glazes = [
  { id: "cobalt", name: "Cobalt", hex: "#2444c9" },
  { id: "bottle", name: "Bottle", hex: "#174a35" },
  { id: "rhubarb", name: "Rhubarb", hex: "#e2447f" },
  { id: "chalk", name: "Chalk", hex: "#e9ecea" },
  { id: "mustard", name: "Mustard", hex: "#dda318" },
];

export const POST = 6.5;
export const FREE_FROM = 60;
export const pounds = (n: number) => `£${n.toFixed(Number.isInteger(n) ? 0 : 2)}`;
