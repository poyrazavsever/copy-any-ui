import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  petrol: "#0C2B31",
  raised: "#163C43",
  line: "#2A5058",
  bone: "#F0E8D8",
  muted: "#A5BBBB",
  vermilion: "#FF6243",
  onVermilion: "#0C2B31",
};

export const fonts = {
  display: "Newsreader_400Regular",
  body: "AlbertSans_500Medium",
  bold: "AlbertSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
