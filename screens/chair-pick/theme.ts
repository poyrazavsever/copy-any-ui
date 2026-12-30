import { Platform } from "react-native";

/** Change the look here. Walls and floors belong to the fabrics, in index.tsx. */
export const colors = {
  ink: "#2B201B",
  onInk: "#FFFFFF",
  quiet: "rgba(43, 32, 27, 0.62)",
  /** The tick on a dark and on a pale fabric. */
  tick: "#FFFFFF",
};

export const fonts = {
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_600SemiBold",
  display: "HankenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
