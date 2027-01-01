import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  orange: "#FF6A1F",
  /** The part of the time that is gone. */
  orangeDeep: "#D94F0B",
  navy: "#14215A",
  white: "#FFFFFF",
  yellow: "#FFD23F",
  sky: "#A5D6FF",
  pink: "#FFB9CD",
};

export const fonts = {
  fat: "BricolageGrotesque_800ExtraBold",
  strong: "BricolageGrotesque_700Bold",
  body: "BricolageGrotesque_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
