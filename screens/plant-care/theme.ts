import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#F3EFE8",
  water: "#A8CFE3",
  ink: "#1D3A2D",
  muted: "#4B6154",
  button: "#1D3A2D",
  onButton: "#F3EFE8",
};

export const fonts = {
  body: "DMSans_500Medium",
  bold: "DMSans_600SemiBold",
  display: "DMSerifDisplay_400Regular",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
