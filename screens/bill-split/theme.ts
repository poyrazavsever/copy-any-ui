import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  tangerine: "#FF8B2C",
  tangerineDeep: "#EC7614",
  cream: "#FFF5E6",
  creamDeep: "#F6E3C8",
  brown: "#3C1E0E",
  muted: "#7A5A45",
  onBrown: "#FFF5E6",
};

export const fonts = {
  body: "RedHatDisplay_500Medium",
  bold: "RedHatDisplay_700Bold",
  display: "RedHatDisplay_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
