import { Platform } from "react-native";

/** Change the look here. The colour of each country is in `GROUND`. */
export const colors = {
  ink: "#0C313A",
  pale: "#EDF5F3",
  muted: "#4D666C",
  line: "#D5DEDF",
  white: "#FFFFFF",
  shade: "rgba(12, 49, 58, 0.55)",
};

/** One flat colour per currency and the colour of the words on it. Any two can share the screen. */
export const GROUND = {
  EUR: { ground: "#0C313A", ink: "#EDF5F3" },
  CZK: { ground: "#FF7D3B", ink: "#0C313A" },
  PLN: { ground: "#FFACC8", ink: "#0C313A" },
  HUF: { ground: "#D2DD4E", ink: "#0C313A" },
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
