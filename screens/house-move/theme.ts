import { Platform } from "react-native";

/** Change the look here: a sunflower lorry, a brown road, white boxes, a clear sky. */
export const colors = {
  yellow: "#FFC72C",
  ink: "#2E1D12",
  muted: "#5F4A38",
  white: "#FFFFFF",
  sky: "#CFE9F8",
  blue: "#82C6ED",
  onInk: "#CDBCAC",
  inkLine: "#4D3828",
  line: "#E4DCD3",
  boxSide: "#E9E3DA",
  glass: "#EAF6FD",
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
