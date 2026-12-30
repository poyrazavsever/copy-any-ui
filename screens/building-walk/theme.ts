import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  black: "#0B0B0A",
  raised: "#1E1E1C",
  line: "#3A3A36",
  words: "#F6F5F0",
  muted: "#A9A8A0",
  yellow: "#FFE100",
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
  /** Only for numbers. */
  number: "BigShoulders_800ExtraBold",
};

export const EDGE = 20;
/** Width divided by height of every facade photo. */
export const RATIO = 291 / 640;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
