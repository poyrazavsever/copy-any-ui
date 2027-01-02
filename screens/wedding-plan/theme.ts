import { Platform } from "react-native";

/** Change the look here: fresh white, poppy red and soft lilac. */
export const colors = {
  white: "#FFFFFF",
  lilac: "#EAE3F7",
  cloth: "#CDBFEA",
  edge: "#8C7AB5",
  line: "#E6E1EC",
  ink: "#2B1A30",
  muted: "#685A70",
  poppy: "#C9201C",
  onPoppy: "#FFFFFF",
  quiet: "#FFE4DF",
  seam: "#E58A82",
};

export const fonts = {
  serif: "DMSerifDisplay_400Regular",
  body: "HankenGrotesk_400Regular",
  strong: "HankenGrotesk_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
