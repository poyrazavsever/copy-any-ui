import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  /** The ground at 1, in the middle and at 10. */
  calm: "#E3E8D8",
  sand: "#F3E5CD",
  warm: "#F8BFA6",
  deep: "#0E2B2E",
  deepLine: "#2A4A4C",
  onDeep: "#FBF4E8",
  onDeepMuted: "#B4C6C3",
  coral: "#FF7A5C",
  coralDark: "#E25C3F",
  ink: "#12302F",
  muted: "#435955",
  line: "#12302F1F",
};

export const fonts = {
  body: "AlbertSans_500Medium",
  bold: "AlbertSans_600SemiBold",
  display: "AlbertSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
