import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  fog: "#ECF0EE",
  line: "#D3DAD6",
  white: "#FFFFFF",
  ink: "#15211B",
  muted: "#54615A",
  green: "#2BE070",
};

export const fonts = {
  body: "Sora_400Regular",
  bold: "Sora_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
