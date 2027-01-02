import type { AllergenId } from "./allergens";
import { colors } from "./theme";

export type Kind = "bag" | "box" | "jar";
export type Packet = {
  id: string;
  name: string;
  kind: Kind;
  colour: string;
  /** The ingredients as printed, in English. */
  text: string;
};

/** What this person avoids. Replace with what you saved for them. */
export const MINE: AllergenId[] = ["milk", "nuts", "sesame"];

/** Every packet checked so far. The first one is open when the app starts. */
export const PACKETS: Packet[] = [
  {
    id: "wafers",
    name: "Hazelnut wafers",
    kind: "bag",
    colour: colors.currant,
    text: "Wheat flour, sugar, sunflower oil, hazelnuts 12%, skimmed milk powder, cocoa butter, cocoa, soya lecithin, salt. May contain almonds.",
  },
  {
    id: "crackers",
    name: "Seed crackers",
    kind: "box",
    colour: colors.mauve,
    text: "Wheat flour, sesame seeds 9%, linseed, rapeseed oil, pumpkin seeds, barley malt extract, yeast, sea salt.",
  },
  {
    id: "soup",
    name: "Tomato soup",
    kind: "jar",
    colour: colors.plum,
    text: "Tomatoes 84%, onion, single cream (milk) 5%, sugar, rapeseed oil, celery, basil, garlic, salt, black pepper.",
  },
  {
    id: "bars",
    name: "Oat bars",
    kind: "box",
    colour: colors.currant,
    text: "Rolled oats 54%, golden syrup, rapeseed oil, raisins, dates, sunflower seeds, cinnamon, sea salt.",
  },
  {
    id: "curry",
    name: "Coconut curry",
    kind: "bag",
    colour: colors.lilac,
    text: "Coconut milk 60%, water, onion, chickpeas, ginger, lemongrass, mustard seeds, turmeric, coriander, nutmeg, salt.",
  },
  {
    id: "pickles",
    name: "Dill pickles",
    kind: "jar",
    colour: colors.mauve,
    text: "Gherkins, water, spirit vinegar, sugar, salt, dill, mustard seeds, preservative: sulphur dioxide.",
  },
];

/** Fills the paste page for someone who only wants to try it. */
export const EXAMPLE = {
  name: "Trail mix",
  text: "Raisins, roasted cashews 20%, pumpkin seeds, dried mango (sulphur dioxide), sunflower oil, salt. May contain peanuts and sesame.",
};
