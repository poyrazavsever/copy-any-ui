import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  /** Tiles and the ground of the map. */
  mint: "#CDEEDD",
  mintDeep: "#A4DCC0",
  water: "#B3D8EE",
  navy: "#15234F",
  onNavy: "#FFFFFF",
  muted: "#55607F",
  /** The part of the way still to go. */
  ahead: "#7F93B8",
};

export const fonts = {
  body: "Lexend_400Regular",
  medium: "Lexend_500Medium",
  bold: "Lexend_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
