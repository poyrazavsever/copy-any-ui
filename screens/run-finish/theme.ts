import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ground: "#FF4A1C",
  /** The route before it is drawn, and the lake it goes round. */
  deep: "#E8390C",
  line: "#FFFFFF",
  ink: "#2B0A03",
};

export const fonts = {
  body: "Figtree_600SemiBold",
  number: "BigShoulders_800ExtraBold",
  display: "BigShoulders_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
