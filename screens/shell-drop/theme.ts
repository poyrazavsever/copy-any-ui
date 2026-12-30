import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  black: "#0B0B0C",
  red: "#DB2218",
  white: "#FFFFFF",
  muted: "#A9A9AE",
  line: "#3A3A3F",
  person: "#8B8B91",
};

export const fonts = {
  body: "Geist_400Regular",
  bold: "Geist_600SemiBold",
  /** Always in capitals. */
  display: "BigShoulders_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
