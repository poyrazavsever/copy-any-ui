import { Platform } from "react-native";

/** Change the look here. Mint is the left hand, peach the right one, on every page. */
export const colors = {
  night: "#1A2542",
  /** Lines and quiet fields on the night. */
  dusk: "#2E3B5E",
  deep: "#0E1529",
  ivory: "#F5EEDF",
  /** The front edge of a white key. */
  edge: "#CFC4AD",
  /** The same edge on a coloured key. */
  shade: "rgba(20, 27, 48, 0.28)",
  muted: "#A9B2CC",
  left: "#8FE0BF",
  right: "#FFB58C",
  ink: "#141B30",
  slip: "#E8604C",
};

export const fonts = {
  big: "BigShoulders_700Bold",
  strong: "BigShoulders_600SemiBold",
  body: "BigShoulders_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
