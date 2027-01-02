import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  /** Words on a light sky, and words on a dark one. */
  ink: "#12303C",
  light: "#F4F8F8",
  /** The week page. */
  paper: "#EAF4F8",
  muted: "#4A6670",
  line: "#C9DDE5",
  bar: "#6FB3D2",
  wet: "#8AA3AE",
  sun: "#F2A81D",
};

/** The sky around sunrise, by whole hours from it. */
export const MORNING: Record<number, string> = {
  [-1]: "#3F4A73",
  0: "#F2B8A0",
  1: "#F6DDBB",
  2: "#D6E8E6",
};
/** The same around sunset. */
export const EVENING: Record<number, string> = {
  [-2]: "#D8E7DA",
  [-1]: "#F5DEA2",
  0: "#F2AE66",
  1: "#8C3F62",
  2: "#43305A",
};
/** From midday outwards. */
export const DAY = ["#98CDE9", "#A6D4EB", "#B5DBEC", "#C4E2EC"];
export const NIGHT = ["#0D1926", "#101F2E", "#142638"];
export const RAIN = { day: "#9AAFB8", night: "#22394A" };
/** The skies that need light words. */
export const DARK = new Set([...NIGHT, RAIN.night, "#3F4A73", "#8C3F62", "#43305A"]);

export const fonts = {
  body: "DMSans_400Regular",
  bold: "DMSans_600SemiBold",
  /** Only for degrees: the thinner one where they are largest. */
  figure: "BigShoulders_200ExtraLight",
  huge: "BigShoulders_100Thin",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
