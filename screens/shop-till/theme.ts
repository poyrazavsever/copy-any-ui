import { Platform } from "react-native";

/** Change the look here: white, one strong pink for what is sold, dark green for money. */
export const colors = {
  white: "#FFFFFF",
  petal: "#FFE9F0",
  leaf: "#E3EFE6",
  pink: "#E4126B",
  /** The same pink on the dark green. */
  bright: "#FF5C9E",
  green: "#0B3A2C",
  greenLight: "#1B5442",
  onGreen: "#CBE0D5",
  ink: "#12281F",
  muted: "#4B6157",
  gold: "#F2CF7E",
  silver: "#DFE5E2",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  strong: "HankenGrotesk_700Bold",
  heavy: "HankenGrotesk_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
