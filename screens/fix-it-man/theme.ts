import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  wall: "#E6E1DA",
  trim: "#C4B9AC",
  wood: "#6B5343",
  woodDark: "#553F31",
  brown: "#241A14",
  brownSoft: "#40312A",
  orange: "#FF6A1F",
  orangeDark: "#DF4F08",
  white: "#FFFFFF",
  ink: "#241A14",
  muted: "#685A50",
  onBrownMuted: "#D3C7BC",
  line: "#D8D1C8",
};

export const fonts = {
  head: "BigShoulders_800ExtraBold",
  body: "InstrumentSans_500Medium",
  strong: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
