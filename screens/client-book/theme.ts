import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  stone: "#D9D8D2",
  stoneLight: "#ECEBE6",
  stoneDeep: "#C6C5BD",
  black: "#141412",
  coal: "#2C2C29",
  ink: "#1D1D1A",
  muted: "#55544D",
  onBlack: "#F1F0EA",
  onBlackMuted: "#A9A89F",
  lime: "#CFFF1F",
};

export const fonts = {
  body: "Geist_400Regular",
  medium: "Geist_500Medium",
  bold: "Geist_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
