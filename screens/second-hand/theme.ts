import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#F5F8F8",
  white: "#FFFFFF",
  mist: "#DCE5E6",
  mint: "#CFE3DB",
  bottle: "#0E4537",
  ink: "#12291F",
  muted: "#53675F",
  pink: "#FFB2CB",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_700Bold",
  heavy: "HankenGrotesk_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
