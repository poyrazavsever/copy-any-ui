import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#006064",
  panel: "#FFF4E6",
  ink: "#3D1239",
  muted: "#785A6D",
  field: "#FFFFFF",
  line: "#DCC9BF",
  wrong: "#B3202C",
  button: "#3D1239",
  onButton: "#FFF4E6",
};

export const fonts = {
  body: "Figtree_500Medium",
  bold: "Figtree_700Bold",
  display: "Figtree_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
