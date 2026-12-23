export type ScentId = "fig" | "neroli" | "iris" | "salt";

export type Scent = {
  id: ScentId;
  name: string;
  note: string;
  ingredients: string;
};

export const scents: Scent[] = [
  {
    id: "fig",
    name: "Fig & Cedar",
    note: "Green fig leaf over dry cedar. Smells like a hot garden wall in September.",
    ingredients:
      "Water, coconut cleansers, aloe leaf juice, glycerin, fig leaf extract, cedarwood oil, citric acid, sea salt.",
  },
  {
    id: "neroli",
    name: "Neroli",
    note: "Orange blossom with a little bitter peel. Bright first, then soft for hours.",
    ingredients:
      "Water, coconut cleansers, orange flower water, glycerin, neroli oil, bitter orange peel oil, citric acid, sea salt.",
  },
  {
    id: "iris",
    name: "Iris Root",
    note: "Powdery iris and a trace of black pepper. The quiet one people ask about.",
    ingredients:
      "Water, coconut cleansers, oat extract, glycerin, iris root extract, black pepper oil, citric acid, sea salt.",
  },
  {
    id: "salt",
    name: "Salt & Sage",
    note: "Clary sage, cold stone, a little seaweed. Good after gardening or fish.",
    ingredients:
      "Water, coconut cleansers, seaweed extract, glycerin, clary sage oil, juniper oil, citric acid, sea salt.",
  },
];

export const sizes = [
  { ml: 250, price: 18 },
  { ml: 500, price: 28 },
] as const;

export const views = [
  { id: "front", label: "Front", turn: 0 },
  { id: "pump", label: "Pump", turn: 0 },
  { id: "label", label: "Label", turn: 0 },
  { id: "back", label: "Back", turn: 180 },
] as const;

export type ViewId = (typeof views)[number]["id"];
