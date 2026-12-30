import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#0C1424",
  raised: "#1A2539",
  line: "#2A374F",
  words: "#F3EEE9",
  muted: "#A9B2C2",
  clay: "#E08B68",
  onClay: "#24110A",
  /** The night colour, fully see-through. Photos fade into it. */
  clear: "rgba(12, 20, 36, 0)",
  veil: "rgba(12, 20, 36, 0.62)",
};

export const fonts = {
  body: "RedHatDisplay_500Medium",
  bold: "RedHatDisplay_700Bold",
};

export const EDGE = 24;
export const RADIUS = 18;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
