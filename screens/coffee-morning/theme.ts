import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#BDD5E7",
  /** Things that lie on the sky: slots, quiet buttons. */
  skyLight: "#D9E7F1",
  paper: "#F7FAFC",
  tint: "#E4EDF4",
  coffee: "#33190D",
  onCoffee: "#F7FAFC",
  /** Second text on sky and on paper. */
  muted: "#5B473D",
  line: "#D3DFE8",
};

export const fonts = {
  display: "RedHatDisplay_800ExtraBold",
  body: "RedHatDisplay_500Medium",
  bold: "RedHatDisplay_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
