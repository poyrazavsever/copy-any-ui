import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  chalk: "#F5F6F0",
  ink: "#12372C",
  tangerine: "#FF7F1F",
  /** A lesson that is over. */
  past: "#D3DCD2",
  line: "#DADFD5",
  muted: "#4C6359",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  strong: "HankenGrotesk_700Bold",
  head: "HankenGrotesk_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
