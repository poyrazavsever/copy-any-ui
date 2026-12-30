import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#FFFFFF",
  ink: "#17301F",
  muted: "#5A6B5F",
  bar: "#0A7239",
  onBar: "#FFFFFF",
  line: "#3B9161",
  button: "#FFFFFF",
  onButton: "#0A5A2D",
  quiet: "#EDF3EE",
};

export const fonts = {
  body: "Onest_500Medium",
  bold: "Onest_700Bold",
  display: "Onest_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
