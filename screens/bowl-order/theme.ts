import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cream: "#FBF5E6",
  leaf: "#1D4A2A",
  onLeaf: "#FBF5E6",
  onLeafMuted: "#C3D3B4",
  ink: "#1F2B1C",
  muted: "#5C6651",
  line: "#E3DCC6",
  tint: "#EDE6D0",
};

export const fonts = {
  display: "YoungSerif_400Regular",
  body: "Figtree_500Medium",
  bold: "Figtree_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
