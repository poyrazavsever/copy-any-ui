import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cream: "#FBF4E8",
  ink: "#3A251B",
  muted: "#77594A",
  line: "#E8DAC4",
  terracotta: "#B4452A",
  pressed: "#9C3820",
  onTerracotta: "#FFF6EA",
};

/** The colours of the drawn map. */
export const land = {
  ground: "#F0E2CB",
  street: "#FFFAF1",
  river: "#A9CBD0",
  park: "#C5D1A6",
};

export const fonts = {
  body: "Outfit_400Regular",
  bold: "Outfit_600SemiBold",
};

export const EDGE = 18;
export const RADIUS = 28;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
