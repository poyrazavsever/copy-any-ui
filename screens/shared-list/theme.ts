import { Platform } from "react-native";

/** Change the look here. Nell is tomato, Otto is spinach, in the whole app. */
export const colors = {
  white: "#FFFFFF",
  ink: "#16281C",
  muted: "#56675B",
  spinach: "#17512F",
  /** Text and lines on spinach. */
  onSpinach: "#CFE5CF",
  tomato: "#D2341A",
  /** The line that strikes a word, bright enough for white and for spinach. */
  strike: "#FF5A3C",
  pale: "#EDF3EA",
  line: "#DCE5D9",
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
