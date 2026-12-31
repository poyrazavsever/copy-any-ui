import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  mist: "#EAF6FB",
  line: "#D2E6EF",
  pool: "#62C9EF",
  ink: "#0D2E42",
  muted: "#4B6778",
  lemon: "#FFE84A",
};

export const fonts = {
  body: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  bold: "Outfit_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
