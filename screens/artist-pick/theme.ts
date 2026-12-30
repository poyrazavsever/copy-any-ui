import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  mist: "#ECEEF1",
  /** Behind a portrait that is not picked. */
  shade: "#D5D9E0",
  white: "#FFFFFF",
  lemon: "#FFE14D",
  ink: "#20232B",
  muted: "#5A606C",
  line: "#CDD2DA",
  onInkMuted: "#A9AFBB",
};

export const fonts = {
  body: "BricolageGrotesque_500Medium",
  bold: "BricolageGrotesque_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
