export type Cloth = {
  id: string;
  name: string;
  mill: string;
  weight: string;
  price: number;
  /** Dark cloths are drawn with light chalk, pale ones with ink. */
  dark: boolean;
};

export const cloths: Cloth[] = [
  { id: "rust", name: "Rust twill", mill: "Ardle", weight: "480\u00a0g", price: 2850, dark: true },
  {
    id: "camel",
    name: "Camel overcoating",
    mill: "Ardle",
    weight: "520\u00a0g",
    price: 3200,
    dark: false,
  },
  {
    id: "grey",
    name: "Stone herringbone",
    mill: "Corriemoor",
    weight: "340\u00a0g",
    price: 2650,
    dark: false,
  },
  {
    id: "check",
    name: "Gun club check",
    mill: "Corriemoor",
    weight: "340\u00a0g",
    price: 2700,
    dark: false,
  },
  {
    id: "navy",
    name: "Navy windowpane",
    mill: "Thirl & Beck",
    weight: "300\u00a0g",
    price: 2900,
    dark: true,
  },
  {
    id: "charcoal",
    name: "Charcoal overcheck",
    mill: "Thirl & Beck",
    weight: "320\u00a0g",
    price: 2900,
    dark: true,
  },
];

export const mills = [
  { name: "Ardle", about: "Perthshire. Heavy twills, dyed in the wool.", ids: ["rust", "camel"] },
  { name: "Corriemoor", about: "Isle of Lewis. Checks and herringbones.", ids: ["grey", "check"] },
  {
    name: "Thirl & Beck",
    about: "Huddersfield. Worsteds for every day.",
    ids: ["navy", "charcoal"],
  },
];

export type Lapel = "notch" | "peak" | "shawl";
export type Buttons = "horn" | "brass" | "tortoise";
export type Lining = "sand" | "wine" | "bottle";
export type Pockets = "flap" | "jetted" | "patch";

export type Choice = {
  cloth: string;
  lapel: Lapel;
  buttons: Buttons;
  lining: Lining;
  pockets: Pockets;
};

export const lapels: { id: Lapel; name: string; note: string }[] = [
  { id: "notch", name: "Notch", note: "Single-breasted, two buttons" },
  { id: "peak", name: "Peak", note: "Double-breasted, six buttons" },
  { id: "shawl", name: "Shawl", note: "Dinner jacket, one button" },
];
export const buttons: { id: Buttons; name: string }[] = [
  { id: "horn", name: "Horn" },
  { id: "brass", name: "Brass" },
  { id: "tortoise", name: "Tortoise" },
];
export const linings: { id: Lining; name: string }[] = [
  { id: "sand", name: "Sand" },
  { id: "wine", name: "Wine" },
  { id: "bottle", name: "Bottle" },
];
export const pockets: { id: Pockets; name: string }[] = [
  { id: "flap", name: "Flap" },
  { id: "jetted", name: "Jetted" },
  { id: "patch", name: "Patch" },
];

export const start: Choice = {
  cloth: "check",
  lapel: "peak",
  buttons: "horn",
  lining: "wine",
  pockets: "flap",
};

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
