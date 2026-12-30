import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  eggshell: "#F5F0E3",
  /** The empty disc, and what is quiet on the page. */
  shell: "#E6DDC8",
  shellDeep: "#CDC1A4",
  blue: "#17295E",
  muted: "#59638A",
  onBlue: "#F5F0E3",
  onBlueMuted: "#BCC5E4",
  poppy: "#DA3218",
  onPoppy: "#FFFFFF",
};

export const fonts = {
  body: "Sora_400Regular",
  medium: "Sora_500Medium",
  bold: "Sora_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
