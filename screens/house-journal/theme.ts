import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#E3E9DC",
  ink: "#1C3A2C",
  muted: "#4C6153",
  line: "#BFCBB9",
  onInk: "#F1F5EC",
  error: "#8C2F1B",
};

export const fonts = {
  light: "Newsreader_300Light",
  body: "Newsreader_400Regular",
  strong: "Newsreader_500Medium",
};

/** The space left and right of everything that isn't a photo. */
export const EDGE = 22;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
