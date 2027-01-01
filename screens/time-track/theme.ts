import { Platform } from "react-native";

/** Change the look here: pale grey-blue, black-blue, and vermilion only for the clock that runs. */
export const colors = {
  air: "#D9E3E9",
  airDeep: "#BCCAD3",
  tape: "#FFFFFF",
  ink: "#0E1B2C",
  muted: "#46566A",
  vermilion: "#FF5226",
  white: "#FFFFFF",
};

export const fonts = {
  body: "Sora_400Regular",
  medium: "Sora_600SemiBold",
  strong: "Sora_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
