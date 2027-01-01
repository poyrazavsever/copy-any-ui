import { Platform } from "react-native";

/** Change the look here. Orange is only for work and for crust. */
export const colors = {
  flour: "#F6F5F2",
  rye: "#234578",
  ryeDeep: "#1A3560",
  ryePale: "#CBD7E8",
  onRye: "#D6E1F1",
  ink: "#16243A",
  muted: "#55627A",
  crust: "#E07B2E",
  white: "#FFFFFF",
};

/** The loaf from pale to nearly black. */
export const crusts = {
  pale: "#E3B566",
  golden: "#B8702A",
  dark: "#5A2D14",
  cut: "#F0D9A8",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  strong: "HankenGrotesk_700Bold",
  big: "HankenGrotesk_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
