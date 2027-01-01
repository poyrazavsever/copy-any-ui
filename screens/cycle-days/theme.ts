import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cream: "#FCF6EC",
  blush: "#F3D2C6",
  /** Days without bleeding. */
  rose: "#D99A8C",
  plum: "#54203F",
  plumDeep: "#3B152C",
  mauve: "#A77D95",
  amber: "#E5A042",
  /** Quiet text. */
  muted: "#7A5468",
  line: "#EADCCD",
};

export const fonts = {
  /** Only for the day number. */
  number: "YoungSerif_400Regular",
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
