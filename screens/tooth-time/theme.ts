import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  /** Sea green: the bathroom. The gum a shade deeper, waiting teeth a shade lighter. */
  sea: "#86D8C5",
  gum: "#57B8A3",
  waiting: "#BCEADF",
  seaPale: "#E3F5F0",
  /** Coral: the part to brush, mornings, and the dentist. */
  coral: "#FF8573",
  coralPale: "#FFD0C7",
  coralDeep: "#F06F5D",
  ink: "#16305C",
  muted: "#4B5F80",
  open: "#DCE6EA",
  line: "#C9D8E2",
  white: "#FFFFFF",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
