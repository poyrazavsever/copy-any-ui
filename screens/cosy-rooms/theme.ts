import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  plaster: "#F0E4D6",
  card: "#FBF6EE",
  red: "#7C2125",
  onRed: "#FFF6EC",
  ink: "#3B211E",
  muted: "#735549",
  track: "#E6D6C5",
  /** Laid over a photo as its lamps go down and its blinds close. */
  dusk: "#2A0F0B",
  glow: "#FFC98A",
};

export const fonts = {
  display: "YoungSerif_400Regular",
  body: "Figtree_500Medium",
  bold: "Figtree_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
