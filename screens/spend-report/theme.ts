import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#B9E1FA",
  skyDeep: "#93CBEE",
  navy: "#13274D",
  white: "#FFFFFF",
  butter: "#FFD766",
  blue: "#78AEF6",
  muted: "#55658A",
  line: "#E1EAF3",
};

export const fonts = {
  body: "Onest_400Regular",
  medium: "Onest_500Medium",
  bold: "Onest_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
