import { Platform } from "react-native";

/** One page, one colour: white before, cobalt on the run, orange after. */
export const colors = {
  white: "#FFFFFF",
  cobalt: "#1C3BF2",
  /** The empty ring and the lock track, sunk into the cobalt. */
  deep: "#122AB8",
  orange: "#FF8420",
  ink: "#0B1238",
  muted: "#565C7C",
  line: "#D9DCEA",
};

export const fonts = {
  body: "Onest_500Medium",
  strong: "Onest_700Bold",
  wide: "Syne_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
