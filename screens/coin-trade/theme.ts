import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  plum: "#170D1E",
  plumRaised: "#2A1B35",
  dot: "#33223F",
  dotFilled: "#7A5796",
  words: "#F6F0F9",
  muted: "#B7A6C3",
  rose: "#FF9FB4",
  lime: "#CDF23C",
  limeDeep: "#B2D727",
  onLime: "#1C1024",
  onLimeMuted: "#4B4A22",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_700Bold",
  display: "HankenGrotesk_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
