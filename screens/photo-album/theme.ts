import { Platform } from "react-native";

/** Change the look here. The photos are the only colour. */
export const colors = {
  page: "#FFFFFF",
  ink: "#17181A",
  muted: "#63666B",
  /** Lines, and the ground of a photo that has none of its own. */
  soft: "#ECECEE",
};

export const fonts = {
  bold: "Geist_600SemiBold",
  body: "Geist_400Regular",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
