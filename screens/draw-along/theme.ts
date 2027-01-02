import { Platform } from "react-native";

/** Change the look here. Vermilion says "look here": where to start, where a shape went off. */
export const colors = {
  paper: "#FFFFFF",
  ground: "#ECE7FA",
  /** The guide under your finger. */
  guide: "#C6B9EF",
  edge: "#D6CDF3",
  line: "#2138A8",
  ink: "#1B2662",
  soft: "#59608F",
  vermilion: "#E8401F",
  onInk: "#FFFFFF",
};

export const fonts = {
  light: "Outfit_300Light",
  body: "Outfit_400Regular",
  medium: "Outfit_500Medium",
};

/** How thick your line is, in paper units. The paper is 300 wide. */
export const PEN = 5;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
