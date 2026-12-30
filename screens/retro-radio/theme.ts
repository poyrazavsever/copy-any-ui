import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cream: "#F6E8CE",
  teal: "#0F6B69",
  orange: "#E8692C",
  apricot: "#F3A963",
  brown: "#33180F",
  brownLine: "#6B4636",
  onBrownMuted: "#D3B79C",
  muted: "#75533F",
};

export const fonts = {
  title: "YoungSerif_400Regular",
  body: "DMSans_500Medium",
  bold: "DMSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
