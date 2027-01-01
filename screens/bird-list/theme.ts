import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#DCE5EA",
  skyDeep: "#C3D1D9",
  white: "#FFFFFF",
  green: "#17382B",
  greenSoft: "#3F5D50",
  berry: "#B3154A",
  berryDeep: "#93103B",
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  strong: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
