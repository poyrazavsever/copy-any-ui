import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  tomato: "#B5230F",
  /** For lines and figures on the night blue. */
  hot: "#FF6A4D",
  night: "#0C1226",
  /** An empty ring on the glass. */
  ring: "#2A3350",
  white: "#FFFFFF",
  onTomato: "#FFE0D9",
  onNight: "#B9C1DB",
};

export const fonts = {
  body: "Lexend_400Regular",
  strong: "Lexend_600SemiBold",
  big: "Lexend_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
