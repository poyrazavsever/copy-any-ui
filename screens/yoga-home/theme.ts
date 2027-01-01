import { Platform } from "react-native";

/** Change the look here. Light pages for choosing, a dark one for the practice itself. */
export const colors = {
  paper: "#F5F5EF",
  white: "#FFFFFF",
  clay: "#97402C",
  clayDeep: "#7B3121",
  ink: "#26332D",
  eucalyptus: "#C9D3C8",
  muted: "#58675F",
  line: "#DADFD6",
};

export const night = {
  ground: "#1E2A25",
  text: "#F0F1EA",
  quiet: "#A9B8AE",
  breath: "#E48F73",
  button: "#31413A",
};

export const fonts = {
  light: "Figtree_300Light",
  body: "Figtree_400Regular",
  bold: "Figtree_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
