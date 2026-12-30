import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#F6F7F9",
  /** The ground while the heating is off. */
  off: "#E3E6EA",
  ink: "#1D2A44",
  onInk: "#FFFFFF",
  muted: "#55607A",
  line: "#DADEE6",
  /** The wheel lies on the coloured ground and lets a little of it through. */
  wheel: "rgba(255, 255, 255, 0.55)",
  quiet: "rgba(255, 255, 255, 0.5)",
};

/** The colour of a temperature, from cold blue to warm red. Every one carries dark ink. */
export const WARMTH = {
  degrees: [16, 19, 21, 24, 28],
  colors: ["#8FC6F2", "#C6E3EE", "#FBE7B4", "#FBBE80", "#F2876E"],
};

export const fonts = {
  body: "RedHatDisplay_500Medium",
  bold: "RedHatDisplay_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
