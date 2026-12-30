import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  black: "#12100E",
  ink: "#1C1815",
  coral: "#FF7059",
  sky: "#8FCBFF",
  cream: "#F8ECD2",
  /** Cream on cream can't be seen, so its bars in the month are darker. */
  sand: "#D3B473",
  /** Lines and quiet words on the cream month. */
  line: "#E4D5B5",
  muted: "#6B604E",
  onBlack: "#F8ECD2",
  onBlackMuted: "#B5AA97",
};

export const fonts = {
  body: "BricolageGrotesque_400Regular",
  medium: "BricolageGrotesque_600SemiBold",
  bold: "BricolageGrotesque_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
