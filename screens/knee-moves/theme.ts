import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  lilac: "#D8D6E6",
  /** The body and the chair: there, but not the point. */
  lilacDeep: "#B7B4CF",
  white: "#FFFFFF",
  blue: "#1F2D5A",
  muted: "#4B5478",
  coral: "#FF8A6C",
};

export const fonts = {
  body: "Nunito_500Medium",
  strong: "Nunito_700Bold",
  big: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
