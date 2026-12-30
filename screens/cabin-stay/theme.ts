import { Platform } from "react-native";

/** Change the look here. The ground is the lake in the photo, a little deeper. */
export const colors = {
  ground: "#0D2E2D",
  /** The same colour without any of it, for the fade over the photo. */
  groundClear: "#0D2E2D00",
  words: "#F3EFE4",
  muted: "#A3BAB2",
  taken: "#7F9C94",
  range: "#F3EFE4",
  onRange: "#0D2E2D",
};

export const fonts = {
  body: "InstrumentSans_500Medium",
  bold: "InstrumentSans_600SemiBold",
  display: "Newsreader_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
