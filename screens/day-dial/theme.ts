import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  pink: "#FF6E8A",
  pinkLine: "#F0577A",
  blush: "#FFD3DB",
  /** The ring where nothing is planned, and where something is. */
  track: "#FDEBEE",
  taken: "#F5B9C5",
  aubergine: "#2D1031",
  muted: "#6E5570",
  white: "#FFFFFF",
  tint: "#F7F0F5",
  onDark: "#FFFFFF",
  onDarkMuted: "#D9C5DB",
  alert: "#B3123A",
};

export const fonts = {
  body: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  bold: "Outfit_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
