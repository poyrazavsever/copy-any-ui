import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  mist: "#E7EDE8",
  mistDeep: "#D3DDD5",
  forest: "#17352A",
  forestLight: "#2A4D3F",
  shade: "#0C1C18",
  ink: "#16302A",
  muted: "#51675E",
  onForest: "#EEF3EF",
  onForestMuted: "#A9C0B4",
  line: "#C4D0C7",
  moss: "#B9D38C",
};

export const fonts = {
  title: "Newsreader_500Medium",
  body: "Figtree_400Regular",
  medium: "Figtree_500Medium",
  bold: "Figtree_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
