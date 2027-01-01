import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sand: "#F6EAD7",
  path: "#FFF8EA",
  forest: "#1F4A37",
  forestDeep: "#163628",
  /** The hill further away, and quiet paths. */
  hill: "#7FA183",
  tangerine: "#FF7D1F",
  /** Tangerine for words on forest. */
  glow: "#FF9C55",
  ink: "#183A2B",
  muted: "#55675A",
  /** The map. */
  land: "#E3E6CC",
  park: "#B5CCA0",
  pond: "#A9CFD3",
};

export const fonts = {
  bold: "BricolageGrotesque_700Bold",
  body: "BricolageGrotesque_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
