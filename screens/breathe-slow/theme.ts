import { Platform } from "react-native";

/** Two flat colours carry the whole screen. Change the look here. */
export const colors = {
  ground: "#3A4210",
  petal: "#FFC0D9",
};

export const fonts = {
  body: "AlbertSans_500Medium",
  bold: "AlbertSans_700Bold",
  display: "AlbertSans_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
