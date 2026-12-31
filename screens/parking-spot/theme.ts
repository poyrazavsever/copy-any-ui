import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  ground: "#DDE0E1",
  block: "#CBCFD1",
  line: "#D5D8DA",
  asphalt: "#3B3F43",
  asphaltDeep: "#2B2E31",
  ink: "#212427",
  muted: "#5A6066",
  onDarkMuted: "#C3C8CC",
  yellow: "#FFC914",
  yellowDeep: "#E5AE00",
};

/** The colours of the other cars. */
export const PAINT = ["#F3F3F0", "#8D949A", "#B5402F", "#D3D6D8", "#4A7294", "#17191B"];

export const fonts = {
  body: "AlbertSans_500Medium",
  strong: "AlbertSans_700Bold",
  road: "BigShoulders_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
