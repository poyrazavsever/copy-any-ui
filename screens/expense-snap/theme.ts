import { Platform } from "react-native";

/** Change the look here: blue-violet for the trip, white slips, paper yellow for what needs a hand. */
export const colors = {
  violet: "#4534E3",
  /** The thread and quiet lines on the violet. */
  thread: "#8D81F5",
  onViolet: "#E4E0FF",
  yellow: "#FFDF70",
  yellowDeep: "#E9C142",
  white: "#FFFFFF",
  pale: "#EFEDFC",
  ink: "#1C1840",
  muted: "#5B5779",
};

export const fonts = {
  body: "IBMPlexSans_400Regular",
  medium: "IBMPlexSans_500Medium",
  strong: "IBMPlexSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
