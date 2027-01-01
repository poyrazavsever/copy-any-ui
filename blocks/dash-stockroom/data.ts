export type Item = {
  id: string;
  name: string;
  bay: string;
  count: number;
  min: number;
  /** As many as fit on the shelf. */
  full: number;
};

export const RACKS = [
  { id: "A", kind: "Pendant lamps" },
  { id: "B", kind: "Table lamps" },
  { id: "C", kind: "Wall and floor lamps" },
  { id: "D", kind: "Bulbs" },
  { id: "E", kind: "Cables and switches" },
  { id: "F", kind: "Shades" },
];
export const BAYS = 8;
export const MOST = 3;

const shelf = (bay: string, name: string, count: number, min: number, full: number): Item => ({
  id: `${bay}-${name}`,
  name,
  bay,
  count,
  min,
  full,
});

export const stock: Item[] = [
  shelf("A1", "Opal globe, 20 cm", 14, 4, 16),
  shelf("A2", "Opal globe, 30 cm", 7, 4, 12),
  shelf("A3", "Enamel dome, white", 9, 4, 12),
  shelf("A4", "Enamel dome, green", 2, 4, 12),
  shelf("A5", "Linen drum, 40 cm", 5, 3, 8),
  shelf("A6", "Smoked glass drop", 8, 3, 10),
  shelf("A7", "Paper lantern, large", 18, 6, 20),
  shelf("B1", "Bedside lamp, oak", 11, 5, 14),
  shelf("B2", "Desk lamp, folding", 6, 4, 14),
  shelf("B3", "Desk lamp, clamp", 12, 4, 12),
  shelf("B5", "Mushroom lamp, small", 3, 5, 15),
  shelf("B6", "Mushroom lamp, large", 4, 2, 6),
  shelf("B7", "Ceramic base, blue", 9, 3, 10),
  shelf("B8", "Ceramic base, white", 5, 3, 10),
  shelf("C1", "Bath wall lamp", 13, 5, 16),
  shelf("C2", "Reading arm, brass", 4, 3, 10),
  shelf("C3", "Reading arm, black", 9, 3, 10),
  shelf("C4", "Up and down light", 6, 4, 12),
  shelf("C6", "Arc floor lamp", 2, 1, 3),
  shelf("C7", "Tripod floor lamp", 3, 2, 4),
  shelf("C8", "Floor lamp, slim", 1, 2, 6),
  shelf("D1", "LED bulb E27, warm", 84, 40, 120),
  shelf("D1", "LED bulb E27, dim", 30, 20, 60),
  shelf("D2", "LED bulb E14, warm", 96, 40, 120),
  shelf("D3", "Filament globe E27", 42, 15, 48),
  shelf("D4", "Filament candle E14", 22, 20, 60),
  shelf("D5", "GU10 spot, warm", 18, 30, 90),
  shelf("D5", "GU10 spot, cool", 26, 15, 60),
  shelf("D6", "G9 capsule", 55, 20, 80),
  shelf("D7", "LED strip, 5 m", 17, 8, 20),
  shelf("D8", "Driver for strips", 9, 6, 24),
  shelf("E1", "Fabric cable, black", 31, 10, 40),
  shelf("E2", "Fabric cable, red", 12, 10, 40),
  shelf("E3", "Ceiling rose, white", 28, 10, 30),
  shelf("E4", "Lamp holder, brass", 16, 12, 50),
  shelf("E5", "Foot switch", 7, 10, 40),
  shelf("E6", "Hand dimmer", 19, 8, 24),
  shelf("E7", "Plug, UK, 3 A", 48, 20, 60),
  shelf("F1", "Cone shade, 25 cm", 12, 5, 15),
  shelf("F2", "Cone shade, 35 cm", 8, 5, 15),
  shelf("F3", "Drum shade, cream", 14, 5, 15),
  shelf("F4", "Drum shade, moss", 4, 5, 15),
  shelf("F6", "Glass shade, ribbed", 6, 3, 8),
  shelf("F7", "Shade ring, E27", 35, 12, 50),
  shelf("F8", "Glass shade, clear", 2, 2, 8),
];

/** What the shop floor asked for this morning. */
export const ORDER = 2184;
export const picks: { item: string; amount: number }[] = [
  { item: "A3-Enamel dome, white", amount: 2 },
  { item: "D3-Filament globe E27", amount: 4 },
  { item: "B7-Ceramic base, blue", amount: 1 },
  { item: "F3-Drum shade, cream", amount: 1 },
];

export const allBays = RACKS.flatMap((r) =>
  Array.from({ length: BAYS }, (_, b) => `${r.id}${b + 1}`),
);
export const isLow = (i: Item) => i.count < i.min;
export const kindOf = (bay: string) => RACKS.find((r) => r.id === bay[0])?.kind ?? "";
export const inBay = (items: Item[], bay: string) => items.filter((i) => i.bay === bay);

/** 0 is empty, 4 is nearly full. */
export function level(items: Item[]) {
  const count = items.reduce((sum, i) => sum + i.count, 0);
  const full = items.reduce((sum, i) => sum + i.full, 0);
  if (!count) return 0;
  return Math.max(1, Math.min(4, Math.ceil((count / full) * 4)));
}
