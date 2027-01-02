import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#8FD0F7",
  skyDeep: "#2C69A3",
  white: "#FFFFFF",
  cream: "#FFF1D2",
  brick: "#BE3A2B",
  brickDark: "#98291D",
  sun: "#FFC93C",
  leaf: "#1F6B4A",
  ink: "#16293F",
  inkOnSky: "#24435F",
  muted: "#56677A",
  kerb: "#B7C7D4",
  line: "#DCE5EC",
  onBrick: "#FFE3DC",
};

export const fonts = {
  head: "Fredoka_500Medium",
  strong: "Figtree_700Bold",
  body: "Figtree_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
