import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#0A111F",
  bar: "#101A2C",
  line: "#223049",
  text: "#EEF6FC",
  muted: "#9DB0C6",
  ice: "#BCE4FA",
  iceMid: "#6FA3CC",
  iceDeep: "#3568A6",
  iceFaint: "#18283F",
  /** Used for one thing only: where you are. */
  apricot: "#FFB27D",
};

export const fonts = {
  body: "Geist_400Regular",
  medium: "Geist_500Medium",
  display: "Geist_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
