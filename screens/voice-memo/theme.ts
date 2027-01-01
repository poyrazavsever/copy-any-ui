import { Platform } from "react-native";

/** Change the look here. Red belongs to recording and to marked moments, to nothing else. */
export const colors = {
  paper: "#EFEDE8",
  white: "#FAF9F6",
  ink: "#241B15",
  muted: "#6B6159",
  line: "#D6D1C8",
  red: "#C62213",
};

export const fonts = {
  body: "IBMPlexSans_400Regular",
  strong: "IBMPlexSans_600SemiBold",
  figures: "IBMPlexMono_400Regular",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
