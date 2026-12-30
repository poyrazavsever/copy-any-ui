import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#F7F2E8",
  ink: "#1C2140",
  muted: "#62647A",
  /** The part of the ring that is still to come. */
  line: "#DDD6C6",
  cobalt: "#0B4FC4",
  onCobalt: "#FFFFFF",
  night: "#0C1A4B",
  /** The same blue, see-through, for the soft edges of the lyrics. */
  nightClear: "rgba(12, 26, 75, 0)",
  nightLine: "#33437F",
  onNight: "#F7F2E8",
  onNightMuted: "#93A2DC",
};

export const fonts = {
  title: "Newsreader_500Medium",
  body: "Figtree_500Medium",
  bold: "Figtree_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
