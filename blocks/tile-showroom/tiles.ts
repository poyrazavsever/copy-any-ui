export type Feel = "matt" | "glossy" | "rough";
export type Pattern = "straight" | "brick" | "herringbone" | "chequer";

export type Tile = {
  id: string;
  name: string;
  look: string;
  colour: string;
  /** Paint on the wall behind it in the drawing. */
  wall: string;
  feel: Feel;
  /** Pounds for a square metre, VAT included. */
  price: number;
  /** The other colour when it is laid as a chequer. */
  partner: string;
};

const PINK_WALL = "#f3c4cd";
const PALE_WALL = "#cfe0df";
const GREEN_WALL = "#7fa48d";

export const TILES: Tile[] = [
  {
    id: "harbour",
    name: "Harbour",
    look: "petrol",
    colour: "#11606b",
    wall: PINK_WALL,
    feel: "matt",
    price: 40,
    partner: "chalk",
  },
  {
    id: "deep-end",
    name: "Deep End",
    look: "dark petrol",
    colour: "#0c414d",
    wall: PINK_WALL,
    feel: "glossy",
    price: 45,
    partner: "blancmange",
  },
  {
    id: "lido",
    name: "Lido",
    look: "light petrol",
    colour: "#3b8f99",
    wall: PINK_WALL,
    feel: "glossy",
    price: 45,
    partner: "chalk",
  },
  {
    id: "rinse",
    name: "Rinse",
    look: "pale petrol",
    colour: "#afcfd1",
    wall: PINK_WALL,
    feel: "matt",
    price: 35,
    partner: "harbour",
  },
  {
    id: "blancmange",
    name: "Blancmange",
    look: "pink",
    colour: "#eba3b4",
    wall: PALE_WALL,
    feel: "matt",
    price: 40,
    partner: "chalk",
  },
  {
    id: "rosehip",
    name: "Rosehip",
    look: "deep pink",
    colour: "#d56d8a",
    wall: PALE_WALL,
    feel: "glossy",
    price: 50,
    partner: "sherbet",
  },
  {
    id: "sherbet",
    name: "Sherbet",
    look: "pale pink",
    colour: "#f5d3d9",
    wall: GREEN_WALL,
    feel: "rough",
    price: 45,
    partner: "oxide",
  },
  {
    id: "oxide",
    name: "Oxide",
    look: "oxide green",
    colour: "#43755a",
    wall: PINK_WALL,
    feel: "rough",
    price: 50,
    partner: "sherbet",
  },
  {
    id: "yew",
    name: "Yew",
    look: "dark green",
    colour: "#294e3d",
    wall: PALE_WALL,
    feel: "rough",
    price: 55,
    partner: "chalk",
  },
  {
    id: "chalk",
    name: "Chalk",
    look: "off-white",
    colour: "#eef1ee",
    wall: GREEN_WALL,
    feel: "matt",
    price: 35,
    partner: "oxide",
  },
];

const byId = new Map(TILES.map((t) => [t.id, t]));

export function tileOf(id: string): Tile {
  return byId.get(id) ?? (TILES[0] as Tile);
}

export const PATTERNS: { id: Pattern; name: string; size: string }[] = [
  { id: "straight", name: "Straight", size: "20 × 20 cm" },
  { id: "brick", name: "Brick", size: "10 × 20 cm" },
  { id: "herringbone", name: "Herringbone", size: "10 × 20 cm" },
  { id: "chequer", name: "Chequer", size: "20 × 20 cm, two colours" },
];

export const JOINTS = [
  { id: "white", name: "White", colour: "#fafbfa" },
  { id: "silver", name: "Silver", colour: "#b9c3c4" },
  { id: "slate", name: "Slate", colour: "#4b5a5e" },
  { id: "petrol", name: "Petrol", colour: "#0a3a44" },
  { id: "pink", name: "Pink", colour: "#f0b6c2" },
];

export const FEELS: Record<Feel, { name: string; grade: string; from: number; to: number }> = {
  glossy: { name: "Glossy", grade: "R9", from: 6, to: 10 },
  matt: { name: "Matt", grade: "R10", from: 10, to: 19 },
  rough: { name: "Rough", grade: "R11", from: 19, to: 27 },
};

/** A box is 24 tiles of 20 × 20 or 48 tiles of 10 × 20: 0.96 m² either way. */
export const BOX_CM2 = 9600;
export const BOX_KG = 19;
export const MIN_SIDE = 100;
export const MAX_SIDE = 600;

export type OrderLine = { tile: Tile; boxes: number; boxPence: number; pence: number };

/** Sides in whole centimetres, money in whole pence: nothing here can drift. */
export function sumUp(width: number, length: number, tile: Tile, pattern: Pattern) {
  const area = width * length;
  const withSpare = (area * 11) / 10;
  const kinds = pattern === "chequer" ? [tile, tileOf(tile.partner)] : [tile];
  const boxesEach = Math.ceil((area * 11) / (10 * BOX_CM2 * kinds.length));
  const lines: OrderLine[] = kinds.map((t) => {
    const boxPence = t.price * 96;
    return { tile: t, boxes: boxesEach, boxPence, pence: boxPence * boxesEach };
  });
  return {
    area,
    withSpare,
    lines,
    boxes: boxesEach * kinds.length,
    pence: lines.reduce((sum, l) => sum + l.pence, 0),
  };
}

export const KERB_PENCE = 3900;
export const CARRY_PENCE = 250;

export function deliveryPence(way: "kerb" | "room", boxes: number) {
  return way === "kerb" ? KERB_PENCE : KERB_PENCE + CARRY_PENCE * boxes;
}

export const metres = (cm: number) => (cm / 100).toFixed(2);
export const squareMetres = (cm2: number) => (Math.round(cm2 / 100) / 100).toFixed(2);

export function pounds(pence: number) {
  const whole = Math.floor(pence / 100)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, ",");
  return `£${whole}.${(pence % 100).toString().padStart(2, "0")}`;
}
