import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#E9EEF6",
  card: "#FFFFFF",
  /** The cut edge of a white card. */
  cardEdge: "#C3CDDD",
  blue: "#2343CF",
  blueEdge: "#5F78E4",
  orange: "#FFB073",
  orangeEdge: "#D98444",
  ink: "#16203D",
  muted: "#53607C",
};

export const fonts = {
  bold: "Onest_700Bold",
  medium: "Onest_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
