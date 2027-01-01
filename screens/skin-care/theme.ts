import { Platform } from "react-native";

/** Change the look here. Milky blue by day, the same bathroom with the light off in the evening. */
export const colors = {
  wall: "#CFDEE8",
  wallLight: "#E4EDF3",
  white: "#FFFFFF",
  /** The front edge of a shelf. */
  edge: "#B4C8D5",
  amber: "#A84E12",
  amberDeep: "#8A3E0C",
  ink: "#20333F",
  muted: "#48606E",
  line: "#DCE6EC",
};

export const night = {
  wall: "#4B6678",
  floor: "#1C2B36",
  plank: "#8BA3B2",
  text: "#F1F5F7",
  quiet: "#B4C5CF",
  amber: "#F2A65A",
};

export const fonts = {
  light: "AlbertSans_300Light",
  body: "AlbertSans_400Regular",
  bold: "AlbertSans_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
