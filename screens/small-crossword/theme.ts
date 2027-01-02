import { Platform } from "react-native";

/** Change the look here. The squares you are working on are aubergine, on every page. */
export const colors = {
  persimmon: "#F0643A",
  /** Persimmon under a finger. */
  press: "#D94F26",
  square: "#FFFFFF",
  ink: "#32102F",
  /** The square the next letter goes into. */
  here: "#FFD9BF",
  /** Clues you have filled in. Still readable, but out of the way. */
  faded: "#80697E",
  /** Quiet words on aubergine. */
  mist: "#CDB4C8",
  /** A day that is not out yet. */
  empty: "#573453",
  wrong: "#B3170B",
};

export const fonts = {
  serif: "Newsreader_400Regular",
  sans: "InstrumentSans_500Medium",
  strong: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
