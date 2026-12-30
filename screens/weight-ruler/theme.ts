import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  lavender: "#D9CFF8",
  pale: "#EBE5FD",
  violet: "#2B1558",
  violetSoft: "#A993E6",
  text: "#2B1558",
  muted: "#5A4884",
  onViolet: "#F6F2FF",
  onVioletMuted: "#CBBDF3",
  track: "#B9A9EA",
};

export const fonts = {
  body: "PlusJakartaSans_500Medium",
  bold: "PlusJakartaSans_700Bold",
  display: "PlusJakartaSans_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
