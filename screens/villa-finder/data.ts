export type House = {
  id: string;
  name: string;
  place: string;
  line: string;
  price: number;
  bedrooms: number;
  land: number;
  /** Square metres of each room. The house's area is their sum. */
  rooms: { name: string; area: number }[];
  photo: number;
  /** Width divided by height. */
  ratio: number;
  /** The part of the photo to keep in view, from 0 (left) to 1 (right). */
  focus: number;
};

/** Houses for sale, in euros. */
export const HOUSES: House[] = [
  {
    id: "lodge",
    name: "Stave Lodge",
    place: "Upper Fennick",
    line: "Timber and stone under a steep roof, with the forest starting at the back door.",
    price: 1240000,
    bedrooms: 5,
    land: 2100,
    rooms: [
      { name: "Living room", area: 58 },
      { name: "Kitchen and dining", area: 41 },
      { name: "Five bedrooms", area: 96 },
      { name: "Three bathrooms", area: 27 },
      { name: "Attic studio", area: 34 },
    ],
    photo: require("./pictures/lodge.webp"),
    ratio: 1100 / 642,
    focus: 0.48,
  },
  {
    id: "pond",
    name: "Pond House",
    place: "Willow Reach",
    line: "One long floor on the water. Every room opens to the deck.",
    price: 1865000,
    bedrooms: 3,
    land: 3400,
    rooms: [
      { name: "Living room", area: 74 },
      { name: "Kitchen and dining", area: 46 },
      { name: "Three bedrooms", area: 63 },
      { name: "Two bathrooms", area: 21 },
      { name: "Library", area: 18 },
    ],
    photo: require("./pictures/pond.webp"),
    ratio: 1100 / 642,
    focus: 0.66,
  },
  {
    id: "terrace",
    name: "Red Deck",
    place: "Cape Orrin",
    line: "A narrow pool, a wide deck, and the sun going down at the end of both.",
    price: 1590000,
    bedrooms: 3,
    land: 980,
    rooms: [
      { name: "Living room", area: 52 },
      { name: "Kitchen and dining", area: 38 },
      { name: "Three bedrooms", area: 57 },
      { name: "Two bathrooms", area: 19 },
    ],
    photo: require("./pictures/terrace.webp"),
    ratio: 667 / 1000,
    focus: 0.5,
  },
  {
    id: "ridge",
    name: "Ridge House",
    place: "Marrow Pass",
    line: "Thick concrete to the road, glass to the valley. Quiet on both sides.",
    price: 975000,
    bedrooms: 2,
    land: 1450,
    rooms: [
      { name: "Living room", area: 49 },
      { name: "Kitchen and dining", area: 28 },
      { name: "Two bedrooms", area: 36 },
      { name: "Bathroom", area: 11 },
    ],
    photo: require("./pictures/ridge.webp"),
    ratio: 1100 / 642,
    focus: 0.44,
  },
  {
    id: "glasshouse",
    name: "Lantern House",
    place: "Tallow Park",
    line: "Two glass floors between old trees. It lights up the whole drive at night.",
    price: 2310000,
    bedrooms: 4,
    land: 2650,
    rooms: [
      { name: "Living room", area: 88 },
      { name: "Kitchen and dining", area: 54 },
      { name: "Four bedrooms", area: 92 },
      { name: "Three bathrooms", area: 31 },
      { name: "Garden room", area: 47 },
    ],
    photo: require("./pictures/glasshouse.webp"),
    ratio: 1100 / 642,
    focus: 0.42,
  },
];

/** A week of evening visits in March, with the hours that are already gone. */
export const DAYS = [
  { id: 11, short: "Thu", name: "Thursday", taken: ["17:30"] },
  { id: 12, short: "Fri", name: "Friday", taken: ["18:00", "18:30"] },
  { id: 13, short: "Sat", name: "Saturday", taken: ["17:00"] },
  { id: 15, short: "Mon", name: "Monday", taken: [] },
  { id: 16, short: "Tue", name: "Tuesday", taken: ["19:00", "19:30"] },
];
export const HOURS = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30"];
export const SUNSET = "18:20";

export type Visit = { day: number; hour: string };

/** 1240000 becomes €1,240,000, the same on every phone. */
export const euros = (price: number) => `€${thousands(price)}`;
export const thousands = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, ",");
export const areaOf = (house: House) => house.rooms.reduce((sum, room) => sum + room.area, 0);
