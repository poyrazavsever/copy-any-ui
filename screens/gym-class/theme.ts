import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#190F1B",
  /** Taken places and the bar at the foot. */
  plum: "#33243A",
  line: "#3B2B42",
  white: "#F8F1E7",
  muted: "#BBAABD",
  mint: "#8DEBC1",
};

export const fonts = {
  display: "Syne_800ExtraBold",
  body: "HankenGrotesk_400Regular",
  strong: "HankenGrotesk_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
