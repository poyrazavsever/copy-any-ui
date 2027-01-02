import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  peach: "#FBCDB3",
  /** Lines and quiet fields on peach. */
  peachDeep: "#EFB092",
  /** The same peach, thin, for fields on white. */
  peachPale: "#FEF0E7",
  plum: "#4B1B43",
  /** Second tone of the drawn things. */
  plumSoft: "#7D4672",
  green: "#6CCB8C",
  greenDeep: "#55B878",
  /** Quiet text on white. */
  muted: "#78596F",
  line: "#EFE3E6",
};

export const fonts = {
  /** Numbers and headings. */
  number: "Newsreader_300Light",
  title: "Newsreader_400Regular",
  body: "Figtree_500Medium",
  bold: "Figtree_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
