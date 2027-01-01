import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#CFE6F5",
  skyFar: "#E6F2FA",
  cloud: "#FFFFFF",
  navy: "#0D2140",
  navySoft: "#1E3559",
  muted: "#4E6079",
  line: "#9DBBD0",
  coral: "#FF6F59",
  coralDeep: "#F0553D",
  coralPale: "#FFD9D2",
  onNavyMuted: "#BFCDE0",
};

export const fonts = {
  body: "Sora_400Regular",
  medium: "Sora_500Medium",
  strong: "Sora_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
