import { Platform } from "react-native";

/** Change the look here. Red is the letterbox and the one button that matters. */
export const colors = {
  sky: "#E9EFF3",
  card: "#FFFFFF",
  red: "#CF1F1F",
  redDeep: "#9E1212",
  sea: "#0D4677",
  ink: "#15283A",
  muted: "#4F6577",
  line: "#C3CFD8",
};

export const fonts = {
  fat: "HankenGrotesk_800ExtraBold",
  strong: "HankenGrotesk_600SemiBold",
  body: "HankenGrotesk_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
