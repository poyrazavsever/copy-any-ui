import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#190F33",
  raised: "#2A1C50",
  line: "#45357A",
  white: "#FFFFFF",
  /** Quiet words on the night. */
  haze: "#BDB2DD",
  lemon: "#E8F651",
  /** The ticket lying behind the first one. */
  lemonDeep: "#C4D32F",
  /** Words and bars on lemon. */
  ink: "#1F1440",
  /** Behind pictures without a ground of their own. */
  lilac: "#C9BCF3",
};

export const fonts = {
  heavy: "HankenGrotesk_800ExtraBold",
  bold: "HankenGrotesk_700Bold",
  body: "HankenGrotesk_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
