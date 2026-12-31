import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  plum: "#1D0E1B",
  plumSoft: "#3B2238",
  seat: "#A07C98",
  cream: "#FCEBD9",
  muted: "#CDB3C3",
  pink: "#FF8496",
  ink: "#26101F",
  inkMuted: "#6B4A60",
};

export const fonts = {
  poster: "BigShoulders_900Black",
  body: "Figtree_500Medium",
  bold: "Figtree_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
