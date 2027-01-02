import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  ink: "#262A12",
  muted: "#62664C",
  tomato: "#D4361C",
  olive: "#4D571C",
  onOlive: "#E2E8BE",
  pale: "#F0F2E2",
  line: "#DFE2CC",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
  display: "Nunito_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
