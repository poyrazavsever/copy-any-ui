import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  wall: "#1E140C",
  /** The colour a lamp throws on the wall. */
  light: "#F2B04C",
  table: "#120B06",
  tableLine: "#33241A",
  /** What the edge of the table looks like under a full lamp. */
  edge: "#B9823A",
  button: "#2A1D13",
  candle: "#FFD88A",
  onCandle: "#2A1B0C",
  words: "#FFF3DC",
  muted: "#B9A48B",
  cord: "#4A3A2C",
};

export const fonts = {
  body: "Epilogue_400Regular",
  medium: "Epilogue_500Medium",
  bold: "Epilogue_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
