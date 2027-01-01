import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  page: "#E7E4EE",
  paper: "#FFFFFF",
  line: "#D3CEDF",
  ink: "#1D1629",
  muted: "#5D556E",
  owed: "#A79AD8",
  green: "#2FC873",
  greenDeep: "#0A6B37",
};

export const fonts = {
  body: "Geist_400Regular",
  strong: "Geist_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
