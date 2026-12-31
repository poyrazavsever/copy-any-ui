import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cobalt: "#1C3FD7",
  cobaltPale: "#D3DBFA",
  white: "#FFFFFF",
  onCobalt: "#DDE4FF",
  yellow: "#FFC72E",
  yellowLight: "#FFE08A",
  yellowDark: "#E39F0B",
  navy: "#131C52",
  muted: "#59608A",
};

export const fonts = {
  body: "Lexend_400Regular",
  medium: "Lexend_600SemiBold",
  heavy: "Lexend_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
