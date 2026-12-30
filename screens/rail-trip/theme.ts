import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cobalt: "#1F3FBF",
  cobaltDeep: "#17309A",
  cream: "#FBF5E6",
  creamDeep: "#EFE6CF",
  onCobalt: "#FBF5E6",
  onCobaltMuted: "#C9D2F5",
  red: "#D42E22",
  ink: "#1A2247",
  muted: "#5A6080",
  line: "#DED4BB",
};

export const fonts = {
  body: "FamiljenGrotesk_400Regular",
  medium: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
