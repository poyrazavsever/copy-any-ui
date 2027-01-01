import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#F8F6F0",
  white: "#FFFFFF",
  blue: "#0A58A6",
  blueDeep: "#07417C",
  red: "#CF2318",
  redDeep: "#A81910",
  ink: "#14212E",
  muted: "#55626E",
  line: "#D9D6CC",
  onBlueMuted: "#D5E5F5",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  strong: "HankenGrotesk_700Bold",
  huge: "HankenGrotesk_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
