import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#FFB92E",
  ink: "#2E1F0F",
  sheet: "#FFFFFF",
  muted: "#75655A",
  line: "#EFE8DF",
  done: "#2F6B3F",
  onDone: "#FFFFFF",
};

export const fonts = {
  body: "BricolageGrotesque_500Medium",
  bold: "BricolageGrotesque_700Bold",
  display: "BricolageGrotesque_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
