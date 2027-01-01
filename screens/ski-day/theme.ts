import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  snow: "#FFFFFF",
  sky: "#D9E8F9",
  far: "#C2D6EF",
  shadow: "#E4EDF8",
  deep: "#0E1859",
  deepSoft: "#26348C",
  onDeepMuted: "#C3CBEF",
  muted: "#55608F",
  line: "#D5DEEC",
  pink: "#FF3D86",
  pinkDeep: "#D80F5E",
  blue: "#1C6DEB",
  red: "#DF1F2D",
  black: "#14171F",
};

export const fonts = {
  body: "BigShoulders_600SemiBold",
  strong: "BigShoulders_700Bold",
  heavy: "BigShoulders_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
