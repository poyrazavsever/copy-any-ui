import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  /** The wall inside, and the same wall when the air is bad. */
  wall: "#F7DFA3",
  bad: "#F5803F",
  floor: "#FDF2D2",
  frame: "#FFFFFF",
  sill: "#E6EDF1",
  glass: "#BCCFDB",
  /** Seen through the glass, and with nothing in between. */
  fog: "rgba(188, 207, 219, 0.62)",
  sky: "#D2E8F5",
  farHill: "#8DB3A6",
  nearHill: "#5C8F80",
  day: "#DFE9EF",
  curve: "#8FB0C4",
  ink: "#1E3343",
  muted: "#48606F",
  onInk: "#FFFFFF",
};

export const fonts = {
  body: "Fredoka_400Regular",
  strong: "Fredoka_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
