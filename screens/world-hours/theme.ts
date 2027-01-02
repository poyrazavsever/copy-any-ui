import { Platform } from "react-native";

/** Change the look here. Orange always means one moment in time. The sky colours are in sky.ts. */
export const colors = {
  ink: "#10131B",
  white: "#FFFFFF",
  orange: "#FF6B1A",
  /** Behind the hours that suit everyone. */
  orangePale: "#FFDCC6",
  ground: "#E8EBF0",
  /** Quiet text on white and grey, and on ink. */
  muted: "#555D6B",
  mutedOnInk: "#A9B0BE",
  line: "#CDD2DB",
};

export const fonts = {
  numeral: "BigShoulders_700Bold",
  body: "InstrumentSans_500Medium",
  bold: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
