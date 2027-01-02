import { Platform } from "react-native";

/** Change the look here. Coral is the last move, and only that. */
export const colors = {
  aubergine: "#2E1A2F",
  plum: "#452A46",
  ivory: "#F4EFE0",
  sage: "#B5C7AA",
  coral: "#FF866C",
  /** The square a piece has just left. */
  coralPale: "#FFB9A6",
  check: "#C93A22",
  white: "#FFFDF6",
  /** Taken black pieces, where they lie on the dark page. */
  ash: "#A184A0",
};

/** Each page has its own ground; words and buttons take their colours from it. */
export type Look = { ground: string; ink: string; soft: string; quiet: string; onInk: string };

export const night: Look = {
  ground: colors.aubergine,
  ink: colors.ivory,
  soft: "#C4AEC2",
  quiet: colors.plum,
  onInk: colors.aubergine,
};
export const paper: Look = {
  ground: "#FBF9F1",
  ink: colors.aubergine,
  soft: "#705E70",
  quiet: "#ECE7D9",
  onInk: colors.ivory,
};
export const leaf: Look = {
  ground: "#DCE6D3",
  ink: colors.aubergine,
  soft: "#594A59",
  quiet: "#C7D5BB",
  onInk: colors.ivory,
};

export const fonts = {
  slim: "BigShoulders_400Regular",
  narrow: "BigShoulders_600SemiBold",
  body: "HankenGrotesk_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
