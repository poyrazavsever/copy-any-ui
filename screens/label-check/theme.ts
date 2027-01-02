import { Platform } from "react-native";

/** Change the look here. Red and green never stand alone: a word and a sign go with them. */
export const colors = {
  paper: "#FFFFFF",
  ink: "#2E0D30",
  currant: "#4B1449",
  plum: "#84458A",
  mauve: "#BC93C8",
  lilac: "#E2CFE8",
  pale: "#F5EEF7",
  muted: "#6A5370",
  line: "#DCCFE0",
  red: "#C4122F",
  green: "#08753B",
};

export const fonts = {
  body: "Inter_500Medium",
  strong: "Inter_700Bold",
  display: "Inter_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
