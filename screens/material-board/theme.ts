import { Platform } from "react-native";

/** Change the look here. The materials bring the only colour. */
export const colors = {
  table: "#DBD7D1",
  ink: "#262421",
  muted: "#5B5751",
  line: "#C2BDB5",
  onInk: "#F5F2ED",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_600SemiBold",
};

export const EDGE = 20;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
