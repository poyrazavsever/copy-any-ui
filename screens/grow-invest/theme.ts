import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ground: "#08211A",
  raised: "#143529",
  line: "#2A5042",
  words: "#EFF8F2",
  muted: "#A3BFB2",
  dark: "#08211A",
  coral: "#FF7E66",
  mint: "#CDEFDD",
  leaf: "#4FA380",
  blush: "#F6CFC0",
};

export const fonts = {
  body: "FamiljenGrotesk_400Regular",
  medium: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
