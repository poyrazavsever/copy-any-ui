import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#FCF8F1",
  /** Word tiles and quiet buttons. */
  sand: "#F1E6D8",
  line: "#E7D9C8",
  chilli: "#C6281B",
  /** Small text on chilli. */
  onChilli: "#FFE9E2",
  cobalt: "#1F3DB0",
  onCobalt: "#DFE6FF",
  peach: "#FFC9A8",
  white: "#FFFFFF",
  ink: "#2A1A16",
  muted: "#6E5A52",
};

/** The gender of a word has one colour everywhere. */
export const articleColor = { el: colors.cobalt, la: colors.chilli };

export const fonts = {
  heavy: "NunitoSans_800ExtraBold",
  bold: "NunitoSans_700Bold",
  body: "NunitoSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
