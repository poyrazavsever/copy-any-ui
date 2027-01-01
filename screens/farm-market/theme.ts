import { Platform } from "react-native";

/** Change the look here. The awnings have their own colours, in data.ts. */
export const colors = {
  white: "#FFFFFF",
  aubergine: "#3D1548",
  lemon: "#FFDD2E",
  /** The paving of the square. */
  stone: "#F1E9F3",

  muted: "#6A4E73",
  line: "#E3B90F",
};

export const fonts = {
  body: "BricolageGrotesque_500Medium",
  strong: "BricolageGrotesque_700Bold",
  big: "BricolageGrotesque_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
