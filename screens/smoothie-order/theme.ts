import { Platform } from "react-native";

/** Change the look here. Each drink brings its own background and name colour, in index.tsx. */
export const colors = {
  ink: "#3B1420",
  onInk: "#FFFFFF",
  shadow: "rgba(59, 20, 32, 0.16)",
};

export const fonts = {
  body: "Figtree_500Medium",
  bold: "Figtree_700Bold",
  display: "Syne_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
