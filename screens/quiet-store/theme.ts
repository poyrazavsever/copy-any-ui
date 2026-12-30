import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#F3EAE6",
  shelf: "#DCC5C0",
  plum: "#3B1D2F",
  plumSoft: "#53324A",
  muted: "#6B4C5C",
  line: "#D9C6C2",
  onPlum: "#F8EFEB",
};

export const fonts = {
  light: "Newsreader_300Light",
  italic: "Newsreader_300Light_Italic",
  body: "Newsreader_400Regular",
  strong: "Newsreader_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
