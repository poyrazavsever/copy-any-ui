import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#D3EDE3",
  ink: "#12382E",
  price: "#A81E45",
  counter: "#174A3C",
  button: "#FFF4DD",
  onButton: "#12382E",
};

export const fonts = {
  bold: "Fredoka_500Medium",
  display: "Fredoka_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
