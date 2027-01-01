import { createContext, useContext } from "react";
import { Platform } from "react-native";

/** Change the look here. Red light only swaps the colours, so every page has to take them from `useLook`. */
const NIGHT = {
  ground: "#05070F",
  disc: "#0C1326",
  raised: "#161F38",
  line: "#3A4769",
  ice: "#EEF4FF",
  muted: "#A3B0CC",
  red: "#FF5B45",
  onRed: "#16060A",
};
const RED: typeof NIGHT = {
  ground: "#050000",
  disc: "#120202",
  raised: "#260505",
  line: "#5A120C",
  ice: "#FF4A36",
  muted: "#D93A28",
  red: "#FF4A36",
  onRed: "#120202",
};
export const LOOKS = { night: NIGHT, red: RED };
export const Look = createContext(NIGHT);
export const useLook = () => useContext(Look);

export const fonts = {
  thin: "AlbertSans_300Light",
  body: "AlbertSans_400Regular",
  strong: "AlbertSans_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
