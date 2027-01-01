import { Platform } from "react-native";

/** Change the look here. The teas bring their own colours, in data.ts. */
export const colors = {
  white: "#F4F8F8",
  water: "#D5E5E8",
  tin: "#E2EAEA",
  ink: "#0E2F27",
  muted: "#4B635C",
  leaf: "#12443A",
  leafLight: "#1F5A4D",
  onLeaf: "#BFD8CF",
  pure: "#FFFFFF",
};

export const fonts = {
  light: "AlbertSans_300Light",
  body: "AlbertSans_400Regular",
  strong: "AlbertSans_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
