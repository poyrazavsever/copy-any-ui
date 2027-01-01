import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  milk: "#FFFAF1",
  raspberry: "#C4164F",
  /** The dark side of the raspberry, for stripes and pressed buttons. */
  jam: "#9C0F3D",
  sky: "#A9DBF5",
  butter: "#FFD968",
  /** The other months on the table, and the cloth that hangs down. */
  cream: "#FFE9A6",
  cloth: "#F2BE3F",
  flame: "#FF8A2B",
  ink: "#3C1A2B",
  soft: "#77525F",
  white: "#FFFFFF",
};

export const fonts = {
  big: "Fredoka_600SemiBold",
  strong: "Fredoka_500Medium",
  body: "Fredoka_400Regular",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
