export type Lens = {
  id: string;
  name: string;
  /** Colour of the glass, 0 to 1 per channel, as the shader wants it. */
  tint: [number, number, number];
  light: number;
  note: string;
};
export type Frame = {
  id: string;
  name: string;
  /** Colour of the acetate in linear light, and how much it is mottled. */
  plate: [number, number, number, number];
};

export const lenses: Lens[] = [
  { id: "smoke", name: "Smoke", tint: [0.62, 0.64, 0.66], light: 12, note: "true colours" },
  { id: "amber", name: "Amber", tint: [0.96, 0.62, 0.26], light: 16, note: "haze and low sun" },
  { id: "bottle", name: "Bottle", tint: [0.42, 0.76, 0.52], light: 14, note: "long days outside" },
  { id: "rose", name: "Rose", tint: [0.95, 0.48, 0.6], light: 24, note: "cloud and snow" },
];

export const frames: Frame[] = [
  { id: "black", name: "Black", plate: [0.006, 0.006, 0.007, 0] },
  { id: "tortoise", name: "Tortoise", plate: [0.46, 0.17, 0.035, 1] },
  { id: "sand", name: "Sand", plate: [0.56, 0.44, 0.31, 0] },
  { id: "pine", name: "Pine", plate: [0.012, 0.055, 0.035, 0] },
];

export const PRICE = 185;

export type Extra = { id: string; name: string; about: string; price: number };
export const extras: Extra[] = [
  { id: "case", name: "Hard case", about: "Waxed canvas over steel", price: 38 },
  { id: "cord", name: "Neck cord", about: "Braided cotton, 70 cm", price: 16 },
  { id: "cloth", name: "Lens cloth", about: "Washes at 40 degrees", price: 9 },
  { id: "spray", name: "Lens spray", about: "30 ml, no alcohol", price: 12 },
  { id: "driver", name: "Hinge driver", about: "With four spare screws", price: 14 },
  { id: "pouch", name: "Soft pouch", about: "Felt, closes with a snap", price: 22 },
];

export const euro = (n: number) => `€${n}`;
