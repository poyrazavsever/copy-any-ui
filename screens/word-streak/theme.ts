import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sun: "#FFCF24",
  sunLight: "#FFE88C",
  ink: "#1C2B6E",
  inkSoft: "#53609A",
  paper: "#FFFFFF",
  tint: "#EEF0F8",
  line: "#DDE1F0",
  wrong: "#C93226",
};

export const fonts = {
  body: "Lexend_400Regular",
  medium: "Lexend_500Medium",
  bold: "Lexend_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
