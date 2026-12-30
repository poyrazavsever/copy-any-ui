import { Platform } from "react-native";

/** Change the look here. The colours of each card are with the cards in `cards.ts`. */
export const colors = {
  background: "#F1EEE7",
  ink: "#211B2B",
  muted: "#665F70",
  line: "#DDD8CE",
  track: "#8A8394",
  on: "#2440D8",
  knob: "#FFFFFF",
  frost: "#E9F1F7",
};

export const fonts = {
  body: "Manrope_500Medium",
  bold: "Manrope_700Bold",
  display: "Manrope_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
