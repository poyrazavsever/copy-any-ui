import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#C6F135",
  ink: "#16260B",
  /** Softer words on the lime, still easy to read. */
  soft: "#3D5514",
  pressed: "#B2DC22",
  warning: "#96180F",
  onInk: "#C6F135",
};

export const fonts = {
  body: "Geist_500Medium",
  bold: "Geist_600SemiBold",
  display: "Geist_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
