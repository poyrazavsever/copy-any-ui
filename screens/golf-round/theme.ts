import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#EDF8F1",
  white: "#FFFFFF",
  line: "#C6E0D1",
  ink: "#0B3D2A",
  muted: "#47695A",
  red: "#D9222F",
  redDeep: "#B21824",
  onDeepMuted: "#C4E3D2",
  // The course, seen from above.
  rough: "#0F6142",
  trees: "#0A4B32",
  fairway: "#35A162",
  stripe: "#3FAE6C",
  green: "#B4EBA4",
  sand: "#F7E8BE",
  water: "#74C8EC",
};

export const fonts = {
  body: "InstrumentSans_500Medium",
  strong: "InstrumentSans_600SemiBold",
  narrow: "BigShoulders_700Bold",
  heavy: "BigShoulders_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
