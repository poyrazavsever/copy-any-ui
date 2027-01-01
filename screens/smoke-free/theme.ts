import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ink: "#10283B",
  white: "#FFFFFF",
  paper: "#F3F6F6",
  muted: "#50636F",
  line: "#CDD7DB",
  /** The air on the first day. */
  fog: "#C6CACB",
  /** The air when it is clear. */
  sky: "#8FD0F5",
  far: "#6FA9CF",
  middle: "#3D7FA8",
  near: "#1F5A6E",
  ground: "#0E3A46",
  /** The sea at night. */
  night: "#0B2233",
  wave: "#28749A",
  waveFar: "#1B4C68",
  onNight: "#BBD5E3",
};

export const fonts = {
  thin: "Manrope_200ExtraLight",
  light: "Manrope_300Light",
  body: "Manrope_500Medium",
  strong: "Manrope_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
