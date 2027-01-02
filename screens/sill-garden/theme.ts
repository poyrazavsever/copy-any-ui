import { Platform } from "react-native";

/** Change the look here. Blue is only ever water and the sky, terracotta only dry pots and dry days. */
export const colors = {
  wall: "#FFFFFF",
  shade: "#E8EDE7",
  sky: "#C9E4F4",
  water: "#1C6EA6",
  waterDeep: "#145580",
  clay: "#CB7A53",
  ink: "#1A2D22",
  muted: "#56665B",
  line: "#DFE5DE",
};

export const fonts = {
  body: "Onest_500Medium",
  strong: "Onest_600SemiBold",
  display: "Onest_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
