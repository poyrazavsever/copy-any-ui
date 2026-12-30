import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#1B1650",
  words: "#F4F1FF",
  muted: "#ABA3E0",
  /** The empty part of the ring, and quiet buttons. */
  track: "#2D2673",
  night: "#8F7BFF",
  moon: "#F4F1FF",
  sun: "#FFC83D",
  ink: "#1B1650",
  star: "#6F66B8",
};

export const fonts = {
  body: "Outfit_400Regular",
  bold: "Outfit_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
