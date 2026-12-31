import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  chalk: "#FBF8F4",
  pink: "#F3D8D6",
  rose: "#E6BAB8",
  blush: "#F8E8E5",
  oxblood: "#5E1522",
  ink: "#34141A",
  muted: "#7B5A5E",
  line: "#E6D8D4",
};

export const fonts = {
  display: "DMSerifDisplay_400Regular",
  body: "InstrumentSans_400Regular",
  bold: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
