import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  ink: "#1B2B41",
  muted: "#566579",
  line: "#DCE3EC",
  blue: "#2B62B3",
  blueSoft: "#EAF1FB",
  clay: "#C27B58",
  /** The band behind the strokes. */
  claySoft: "#F8EAE1",
};

export const fonts = {
  body: "IBMPlexSans_400Regular",
  strong: "IBMPlexSans_600SemiBold",
  number: "IBMPlexSans_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
