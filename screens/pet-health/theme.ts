import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  lilac: "#D6C8F2",
  lilacDeep: "#BCA8E4",
  cream: "#FFF8EA",
  sand: "#F3E7D0",
  cocoa: "#3A231B",
  muted: "#715A4C",
  onLilacMuted: "#5C4653",
  orange: "#F58B3C",
};

export const fonts = {
  body: "Fredoka_400Regular",
  medium: "Fredoka_500Medium",
  bold: "Fredoka_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
