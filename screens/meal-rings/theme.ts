import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  cream: "#FBF4E2",
  creamDeep: "#EFE6CB",
  olive: "#4D5A24",
  oliveSoft: "#A9B07A",
  ink: "#2C3315",
  muted: "#626A45",
  tomato: "#CB3118",
  onTomato: "#FFFFFF",
};

export const fonts = {
  body: "Figtree_500Medium",
  bold: "Figtree_700Bold",
  display: "Figtree_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
