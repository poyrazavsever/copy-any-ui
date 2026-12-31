import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#FBF5EB",
  sand: "#EFDDC2",
  white: "#FFFFFF",
  teal: "#0C3B40",
  tealSoft: "#2F6166",
  muted: "#566A6B",
  line: "#EADFCE",
  tangerine: "#FF8A3D",
};

export const fonts = {
  body: "NunitoSans_500Medium",
  bold: "NunitoSans_700Bold",
  heavy: "NunitoSans_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
