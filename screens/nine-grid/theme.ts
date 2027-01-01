import { Platform } from "react-native";

/** Change the look here. Coral is the number you have in hand, everywhere. */
export const colors = {
  /** The grey-green of the page. It shows between the fields and makes the lines. */
  page: "#CFDBD1",
  field: "#F5F9F5",
  /** Row, column and box of the field you stand on. */
  near: "#E1EAE2",
  ink: "#16221D",
  soft: "#44564D",
  /** Numbers you wrote yourself. */
  own: "#17694F",
  coral: "#FF7C68",
  wrong: "#B0200F",
};

export const fonts = {
  slim: "AlbertSans_300Light",
  body: "AlbertSans_400Regular",
  strong: "AlbertSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
