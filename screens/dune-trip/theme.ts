import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  apricot: "#F6BE8C",
  rust: "#7A2B12",
  rustDeep: "#3B1408",
  cream: "#FFF1DE",
  creamMuted: "#F0CDB0",
  ink: "#451A0C",
  muted: "#73402A",
};

/** One value for each of the five moments of the day, morning first. */
export const hours = {
  sky: ["#F6BE8C", "#FBDDB8", "#FFEFD8", "#F0A266", "#24100F"],
  far: ["#DE8A52", "#E9A86C", "#EDB47C", "#C4602C", "#451C14"],
  near: ["#AB5126", "#A95324", "#A85224", "#8C3414", "#32130E"],
  sun: ["#FFE3BC", "#FFF6E6", "#F7A94E", "#FFE0B0", "#FFE9CC"],
  text: ["#451A0C", "#451A0C", "#451A0C", "#451A0C", "#FFF1DE"],
};

export const fonts = {
  light: "Outfit_300Light",
  body: "Outfit_400Regular",
  medium: "Outfit_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
