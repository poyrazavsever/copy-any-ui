import { Platform } from "react-native";

/** Change the look here: fog white, forest green, and apricot light for a free room. */
export const colors = {
  fog: "#EEF2EE",
  white: "#FFFFFF",
  /** A room somebody is in. */
  dusk: "#D2DCD5",
  apricot: "#FFB57D",
  forest: "#17432F",
  muted: "#4C6257",
  onForest: "#CFE0D6",
};

export const fonts = {
  body: "PlusJakartaSans_500Medium",
  strong: "PlusJakartaSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
