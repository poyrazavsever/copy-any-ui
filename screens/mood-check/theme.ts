import { Platform } from "react-native";

export const ink = "#21143A";

/** Worst to best. Dark ink has to stay readable on every `screen`, and the face on every `head`. */
export const MOODS = [
  { word: "Awful", screen: "#9CA9FB", head: "#5F70EA" },
  { word: "Rough", screen: "#86CFE0", head: "#2F98C0" },
  { word: "Okay", screen: "#AEDFA4", head: "#3EAB79" },
  { word: "Good", screen: "#FFD05E", head: "#F2609C" },
  { word: "Great", screen: "#FFABCF", head: "#F4482F" },
];

export const fonts = {
  body: "Lexend_400Regular",
  bold: "Lexend_600SemiBold",
  display: "Lexend_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
