import { Platform } from "react-native";

/** Change the look here. Each habit wears one of the four bright colours. */
export const colors = {
  green: "#0D3B2D",
  greenLight: "#1B5241",
  ink: "#0B2E23",
  cream: "#F6F2E2",
  onGreenMuted: "#B5CDBF",
  mint: "#A6EBC9",
  coral: "#FF9076",
  butter: "#FFDD78",
};

export const fonts = {
  body: "Lexend_400Regular",
  bold: "Lexend_600SemiBold",
  heavy: "Lexend_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
