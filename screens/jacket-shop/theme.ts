import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  snow: "#FFFFFF",
  ink: "#14232F",
  muted: "#556673",
  line: "#DDE5EB",
  steel: "#2F5F80",
  steelDeep: "#244C68",
  onSteel: "#FFFFFF",
};

export const fonts = {
  body: "Manrope_500Medium",
  bold: "Manrope_700Bold",
  heavy: "Manrope_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
