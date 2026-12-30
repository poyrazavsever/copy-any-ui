import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cherry: "#B80F2E",
  cherryDeep: "#8C0820",
  cream: "#FBF1DC",
  sand: "#EFE0C0",
  line: "#DDCBA5",
  ink: "#3A1218",
  muted: "#775058",
  teal: "#12776F",
  coin: "#FFC93C",
  coinEdge: "#E39A12",
};

export const fonts = {
  body: "BricolageGrotesque_400Regular",
  medium: "BricolageGrotesque_600SemiBold",
  bold: "BricolageGrotesque_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
