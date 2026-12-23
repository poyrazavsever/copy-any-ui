export const fabrics = [
  { id: "moss", name: "Moss bouclé" },
  { id: "rust", name: "Rust wool" },
  { id: "honey", name: "Honey velvet" },
  { id: "cocoa", name: "Cocoa corduroy" },
  { id: "oat", name: "Oat linen" },
] as const;
export type Fabric = (typeof fabrics)[number]["id"];

export const chairs = [
  { id: "pod", name: "Ombro", price: 1480, fabric: "moss" },
  { id: "block", name: "Tijolo", price: 1190, fabric: "rust" },
  { id: "tub", name: "Tulipa", price: 980, fabric: "honey" },
  { id: "loaf", name: "Broa", price: 1260, fabric: "cocoa" },
] as const satisfies readonly { id: string; name: string; price: number; fabric: Fabric }[];
export type ChairId = (typeof chairs)[number]["id"];

export const rooms = [
  {
    id: "armchairs",
    name: "Armchairs",
    alt: "Two round armchairs, one oat and one green, by a low walnut table in evening sun",
    pieces: [
      { name: "Tulipa swivel", size: "92 cm wide", price: 980 },
      { name: "Tijolo with pillow", size: "118 cm wide", price: 1190 },
      { name: "Ombro lounge", size: "132 cm wide", price: 1480 },
    ],
  },
  {
    id: "chairs",
    name: "Chairs",
    alt: "A green dining chair with a curved back at a round walnut table",
    pieces: [
      { name: "Folha dining chair", size: "54 cm wide", price: 340 },
      { name: "Folha with arms", size: "61 cm wide", price: 395 },
      { name: "Banco stool", size: "40 cm wide", price: 210 },
    ],
  },
  {
    id: "sofas",
    name: "Sofas",
    alt: "A long curved cocoa sofa on a walnut plinth under an arched niche",
    pieces: [
      { name: "Curva four seater", size: "310 cm wide", price: 3950 },
      { name: "Curva three seater", size: "240 cm wide", price: 3200 },
      { name: "Broa two seater", size: "168 cm wide", price: 1840 },
    ],
  },
] as const;

export const evening = [
  { id: "ring", name: "Lua", what: "Armchair", price: 1720, tone: "fern" },
  { id: "pebble", name: "Seixo", what: "Love seat", price: 2150, tone: "clay" },
  { id: "drum", name: "Queijo", what: "Footstool", price: 540, tone: "cocoa" },
] as const;

export const euro = (n: number) => `€${n.toLocaleString("en-US")}`;
