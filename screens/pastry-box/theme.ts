import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#8F1021",
  deep: "#6F0817",
  text: "#FFF0E0",
  soft: "#F9CFC8",
  box: "#FBD3CB",
  floor: "#EFB0A8",
  place: "#E59C96",
  onBox: "#7A0B1A",
  button: "#FFF0E0",
  onButton: "#7A0B1A",
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
