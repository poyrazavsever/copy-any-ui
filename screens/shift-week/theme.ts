import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  marigold: "#FFB41F",
  marigoldDeep: "#E59A00",
  black: "#17130C",
  coal: "#2F291D",
  /** Behind the colleagues, light enough for dark hair. */
  card: "#4A4130",
  ink: "#1F190F",
  white: "#FFFFFF",
  muted: "#5F4A1B",
  onBlack: "#FFF6E3",
  onBlackMuted: "#CDC2AC",
};

export const fonts = {
  body: "RedHatDisplay_500Medium",
  bold: "RedHatDisplay_700Bold",
  heavy: "RedHatDisplay_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
