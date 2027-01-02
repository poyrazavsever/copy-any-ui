import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#F5F8FA",
  steel: "#CBD7DE",
  steelDeep: "#A9BAC4",
  ink: "#2B0B18",
  quiet: "#5F5560",
  cherry: "#2B0B18",
  cherrySoft: "#54263A",
  onCherry: "#F5F8FA",
  onCherryQuiet: "#CDB6C0",
  straw: "#EBDD97",
  onStrawQuiet: "#62482F",
  strawDeep: "#C9B45E",
};

/** The glass of a bottle. */
export const glass = { green: "#22553F", leaf: "#7E9148", pink: "#E29C92" };

export const fonts = {
  thin: "Newsreader_200ExtraLight",
  title: "Newsreader_300Light",
  label: "Newsreader_500Medium",
  body: "Figtree_400Regular",
  bold: "Figtree_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
