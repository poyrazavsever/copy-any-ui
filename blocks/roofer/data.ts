import { FLAT_Z, main, type P3 } from "./geometry";

export const PHONE = "01632 960167";
export const PHONE_LINK = "tel:+441632960167";

export type PlaceId =
  "ridge" | "tile" | "valley" | "gutter" | "chimney" | "skylight" | "flat" | "vent";
export type When = "today" | "month" | "year";
export type AccessId = "tower" | "chimney" | "side" | "house";

export const WHENS: { id: When; name: string }[] = [
  { id: "today", name: "Today" },
  { id: "month", name: "This month" },
  { id: "year", name: "This year" },
];

export type Place = {
  id: PlaceId;
  name: string;
  /** Where the water gets in, in metres. */
  at: P3;
  /** Height of the floor it lands on. */
  floor: number;
  sign: string;
  when: When;
  why: string;
  price: [number, number];
  access: AccessId | null;
  repair: string;
};

export const PLACES: Place[] = [
  {
    id: "ridge",
    name: "Ridge",
    at: [8.9, 3.5, main(3.5)],
    floor: 2.7,
    sign: "A damp line along the middle of the upstairs ceiling, worse after wind.",
    when: "month",
    why: "If a cap is hanging loose over a path, make that today.",
    price: [240, 420],
    access: "side",
    repair: "Loose caps come off and go back on with screws and clips.",
  },
  {
    id: "tile",
    name: "Tile",
    at: [10.2, 6.2, main(6.2)],
    floor: 2.7,
    sign: "One round brown spot on a bedroom ceiling. It grows with every shower.",
    when: "today",
    why: "One gap lets the wind lift the tiles next to it.",
    price: [140, 260],
    access: "tower",
    repair: "New tiles slide in under the course above and are nailed.",
  },
  {
    id: "valley",
    name: "Valley",
    at: [5, 6.3, main(6.3)],
    floor: 2.7,
    sign: "A wet corner where two sloping ceilings meet.",
    when: "today",
    why: "Two roofs drain through it, so a small split leaks a lot.",
    price: [380, 720],
    access: "side",
    repair: "The split length comes out, new lead goes in, the edges are cut back.",
  },
  {
    id: "gutter",
    name: "Gutter",
    at: [8.4, 7.45, 4.6],
    floor: 0,
    sign: "Damp at the top of an outside wall, paint lifting beside the window.",
    when: "month",
    why: "Walls dry slowly. Do it before the next long wet spell.",
    price: [120, 280],
    access: "tower",
    repair: "The dropped length is lifted, given new brackets and a new joint.",
  },
  {
    id: "chimney",
    name: "Chimney flashing",
    at: [7, 4.7, main(4.7)],
    floor: 2.7,
    sign: "A brown stain on the chimney breast, usually high up on one side.",
    when: "month",
    why: "It leaks when rain comes from one side. A bucket holds until then.",
    price: [350, 650],
    access: "chimney",
    repair: "New lead is stepped into the brick joints and sealed.",
  },
  {
    id: "skylight",
    name: "Skylight",
    at: [8.6, 5.95, main(5.95)],
    floor: 2.7,
    sign: "A drip from the lower corner of the frame, only in heavy rain.",
    when: "year",
    why: "Wet glass on cold mornings is often just condensation. Wipe it and watch.",
    price: [190, 480],
    access: "side",
    repair: "A new apron goes under the frame and over the tiles below.",
  },
  {
    id: "flat",
    name: "Flat part",
    at: [12.9, 3.7, FLAT_Z],
    floor: 0,
    sign: "The kitchen ceiling still drips hours after the rain has stopped.",
    when: "today",
    why: "Water is standing up there. If the ceiling bulges, keep out from under it.",
    price: [220, 540],
    access: null,
    repair: "We dry the deck, then bond a patch well past the split.",
  },
  {
    id: "vent",
    name: "Vent",
    at: [10.1, 4.6, main(4.6)],
    floor: 5,
    sign: "A few drops in the loft around the pipe, nothing on the ceiling yet.",
    when: "year",
    why: "It can share a visit with another job. Do it before next winter.",
    price: [110, 190],
    access: "tower",
    repair: "The cracked collar is swapped for a new one, tucked under the tiles.",
  },
];

export const placeOf = (id: PlaceId) => PLACES.find((p) => p.id === id) as Place;

export const ACCESS: { id: AccessId; name: string; price: number; use: string }[] = [
  { id: "tower", name: "Tower", price: 180, use: "A tile, a gutter, a vent" },
  { id: "chimney", name: "Chimney platform", price: 460, use: "Flashing, pots and pointing" },
  { id: "side", name: "One side", price: 720, use: "Ridge, valley, skylight" },
  { id: "house", name: "Whole house", price: 1640, use: "A new roof" },
];

export const accessOf = (id: AccessId) => ACCESS.find((a) => a.id === id) as (typeof ACCESS)[0];

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export const VILLAGES = [
  { name: "Skelderby", miles: 0, minutes: 45 },
  { name: "Hobbin Green", miles: 3, minutes: 60 },
  { name: "Aldersyke", miles: 6, minutes: 70 },
  { name: "Crane End", miles: 9, minutes: 80 },
  { name: "Nether Moss", miles: 12, minutes: 95 },
  { name: "Tarrow", miles: 15, minutes: 105 },
  { name: "Whinfold", miles: 18, minutes: 120 },
];

/** Weight in kg per square metre laid, life in years. Usual ranges, not promises. */
export const MATERIALS: {
  name: string;
  weight: [number, number];
  life: [number, number];
  note: string;
}[] = [
  { name: "Clay plain tile", weight: [60, 80], life: [60, 100], note: "Needs a strong frame" },
  { name: "Concrete tile", weight: [42, 55], life: [40, 60], note: "The usual one here" },
  { name: "Natural slate", weight: [25, 40], life: [80, 120], note: "Costs most, lasts longest" },
  { name: "Fibre cement slate", weight: [18, 22], life: [30, 50], note: "Light on old rafters" },
  { name: "Zinc sheet", weight: [5, 8], life: [40, 80], note: "Good on a low slope" },
  { name: "Rubber sheet", weight: [2, 3], life: [25, 40], note: "Only for flat parts" },
];
