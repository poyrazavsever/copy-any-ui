import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  asphalt: "#1D1F22",
  deep: "#141618",
  raised: "#2C3034",
  line: "#555B62",
  lake: "#2A3B45",
  road: "#F5F5F1",
  muted: "#B4BAC0",
  ink: "#16181A",
  inkMuted: "#4B5056",
  pink: "#FF5CA3",
  pinkDeep: "#F0438E",
};

export const fonts = {
  /** Only for numbers and names that have to be read at arm's length. */
  big: "BigShoulders_900Black",
  strong: "Geist_600SemiBold",
  body: "Geist_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
