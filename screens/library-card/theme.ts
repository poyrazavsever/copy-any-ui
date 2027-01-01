import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  page: "#DAE4EC",
  /** Days that are used up, and edges. */
  deep: "#BFCFDB",
  white: "#FFFFFF",
  oxblood: "#701523",
  ink: "#2A2029",
  muted: "#4B5560",
};

export const fonts = {
  body: "NunitoSans_500Medium",
  strong: "NunitoSans_700Bold",
  /** The narrow one, for numbers, covers and headings. */
  narrow: "BigShoulders_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
