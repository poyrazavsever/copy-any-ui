import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  oxblood: "#3A0E15",
  cream: "#F4E7CF",
  creamMuted: "#D3ACA0",
  /** Bars of the wave that are still to come, and thin lines. */
  rust: "#8A4A47",
  line: "#5C262B",
  oxbloodClear: "rgba(58, 14, 21, 0)",
};

export const fonts = {
  title: "BigShoulders_800ExtraBold",
  body: "AlbertSans_500Medium",
  bold: "AlbertSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
