import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cold: "#F1F6F8",
  white: "#FFFFFF",
  glass: "#C9DEE7",
  ice: "#DCECF3",
  lid: "#8FBFD4",
  red: "#D2301B",
  redDark: "#AE2412",
  redPale: "#FBE3DE",
  green: "#1E6B3C",
  greenDark: "#16532E",
  greenPale: "#D9EBDC",
  ink: "#16302A",
  muted: "#546B68",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  strong: "HankenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
