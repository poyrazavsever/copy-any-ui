import { Platform } from "react-native";

/** Change the look here: a dark blue evening and the one yellow of the porch lamp. */
export const colors = {
  dusk: "#101A35",
  raised: "#1D2A4D",
  edge: "#34436C",
  porch: "#FFC84A",
  onPorch: "#1B1A2B",
  white: "#F5F6FA",
  muted: "#AEB9D6",
};

export const fonts = {
  body: "FamiljenGrotesk_400Regular",
  strong: "FamiljenGrotesk_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
