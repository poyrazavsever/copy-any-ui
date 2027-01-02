import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  // The court.
  around: "#9C3A20",
  clay: "#B4472A",
  target: "#C25A3A",
  mark: "#8A3019",
  ball: "#E3F042",
  seam: "#FFFFFF",
  white: "#FFFFFF",
  // Everything off the court.
  green: "#123F2F",
  deep: "#0B2F22",
  onGreenMuted: "#B9D3C6",
  paper: "#F6F9F4",
  line: "#D5DFD6",
  ink: "#123F2F",
  muted: "#4C6659",
};

export const fonts = {
  body: "RedHatDisplay_600SemiBold",
  strong: "RedHatDisplay_700Bold",
  heavy: "RedHatDisplay_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
