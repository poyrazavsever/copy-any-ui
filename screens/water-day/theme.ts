import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  chalk: "#F7F8F4",
  white: "#FFFFFF",
  sea: "#0A4A4C",
  seaDeep: "#073739",
  water: "#79DDD8",
  /** The second wave, just behind the first. */
  waterFar: "#B9EEEA",
  /** An empty glass, and lines that should stay quiet. */
  empty: "#E3EBE7",
  muted: "#47686A",
};

export const fonts = {
  number: "Outfit_400Regular",
  body: "Outfit_400Regular",
  bold: "Outfit_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
