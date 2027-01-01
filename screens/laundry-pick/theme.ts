import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  denim: "#27427A",
  denimSoft: "#5E80C4",
  sky: "#B9D0F5",
  cloud: "#E9F0FC",
  pink: "#FF9CC2",
  pinkPale: "#FFE0EC",
  ink: "#1C2F5A",
  muted: "#56658A",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  strong: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
