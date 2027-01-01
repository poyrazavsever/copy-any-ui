import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#E4E9EA",
  paper: "#FFFFFF",
  brick: "#B23A2A",
  brickDark: "#8A2A1F",
  grass: "#2F7D3C",
  grassPale: "#DDEEDB",
  stone: "#C9CFCE",
  slate: "#46545B",
  glass: "#5F7078",
  light: "#FFD45E",
  ink: "#26302F",
  muted: "#5A6665",
  rule: "#DCE1E1",
};

export const fonts = {
  body: "NunitoSans_600SemiBold",
  strong: "NunitoSans_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
