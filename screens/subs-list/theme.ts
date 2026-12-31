import { Platform } from "react-native";

/** Change the look here. The band of each subscription is in data.ts. */
export const colors = {
  night: "#170F1B",
  plum: "#2A1E30",
  line: "#46374D",
  bone: "#F2EAE0",
  muted: "#B9AABF",
};

export const fonts = {
  body: "FamiljenGrotesk_400Regular",
  medium: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
