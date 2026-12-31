import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#FCF8F1",
  white: "#FFFFFF",
  forest: "#1D4A38",
  forestSoft: "#C5D8CC",
  apricot: "#F6BE8E",
  apricotSoft: "#FBE3CC",
  ink: "#20332B",
  muted: "#5B6A62",
  line: "#E6DECF",
  warn: "#A33A1E",
};

export const fonts = {
  body: "AlbertSans_400Regular",
  medium: "AlbertSans_500Medium",
  bold: "AlbertSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
