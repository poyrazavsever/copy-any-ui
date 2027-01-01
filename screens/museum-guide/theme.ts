import { Platform } from "react-native";

/** The wall paint of a room and what goes on it. */
export type Paint = {
  wall: string;
  ink: string;
  quiet: string;
  /** Keys, lines and everything that lies a little apart from the wall. */
  tint: string;
};

/** Change the look here. */
export const paints = {
  red: { wall: "#6A171C", ink: "#FBF1E9", quiet: "#E5C3BC", tint: "#842A2E" },
  green: { wall: "#17494B", ink: "#F0F6F2", quiet: "#B4D0CB", tint: "#2A6163" },
  grey: { wall: "#D6D3CC", ink: "#24221F", quiet: "#55514B", tint: "#C3BFB6" },
} satisfies Record<string, Paint>;

export const fonts = {
  light: "RedHatDisplay_300Light",
  body: "RedHatDisplay_500Medium",
  bold: "RedHatDisplay_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
