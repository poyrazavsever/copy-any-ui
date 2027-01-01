import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  page: "#FDF8F2",
  shelf: "#CFE4DF",
  glass: "#EEF6F3",
  sand: "#F3E9DD",
  brick: "#BC4A31",
  brickPale: "#EBBFAF",
  teal: "#0E6464",
  tealPale: "#A5CCC6",
  gold: "#F1B63F",
  goldPale: "#F6DDA6",
  goldDeep: "#D08F16",
  ink: "#2B2320",
  muted: "#6C5F58",
};

export const fonts = {
  body: "Figtree_500Medium",
  strong: "Figtree_700Bold",
  /** Rounded, for sums and titles. */
  round: "Fredoka_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
