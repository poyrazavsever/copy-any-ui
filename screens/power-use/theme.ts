import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#0E1735",
  raised: "#1C2750",
  line: "#2B3866",
  sun: "#FFD02F",
  /** Hours that are not chosen, and hours still to come. */
  sunPast: "#A98D33",
  sunNext: "#4A4A45",
  use: "#8FB6FF",
  usePast: "#4F69A3",
  useNext: "#2D3C69",
  onSun: "#1D1B10",
  words: "#F4F6FF",
  muted: "#A9B5D6",
};

export const fonts = {
  body: "AlbertSans_400Regular",
  medium: "AlbertSans_500Medium",
  bold: "AlbertSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
