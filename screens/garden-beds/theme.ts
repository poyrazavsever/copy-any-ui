import { Platform } from "react-native";

/** Change the look here. Brown is only ever the earth of a bed. */
export const colors = {
  white: "#FFFFFF",
  cool: "#EFF4F4",
  coolDeep: "#DCE6E6",
  earth: "#70492F",
  furrow: "#5E3B25",
  earthWord: "#F3E3D6",
  green: "#15803C",
  greenDeep: "#0F6A30",
  leaf: "#3DB65B",
  beet: "#AE1550",
  ink: "#16302B",
  muted: "#516763",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  strong: "Nunito_800ExtraBold",
  heavy: "Nunito_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
