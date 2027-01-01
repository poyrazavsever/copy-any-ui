import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#1D2117",
  room: "#2A2F21",
  raised: "#3A412E",
  line: "#4C543D",
  cream: "#F4ECDC",
  dim: "#B9B7A0",
  amber: "#EFA73C",
};

export const fonts = {
  body: "AlbertSans_500Medium",
  strong: "AlbertSans_700Bold",
  /** Only for the names of the restaurants. */
  name: "YoungSerif_400Regular",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
