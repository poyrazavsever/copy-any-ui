import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sea: "#08699F",
  shallow: "#2C8BBD",
  foam: "#DCEDF5",
  white: "#FFFFFF",
  sand: "#F0DFBC",
  ink: "#0B2B40",
  muted: "#4F6676",
  onSea: "#E4F3FB",
  line: "#D9E4EA",
  quay: "#CFDDE5",
  paint: "#577082",
  buoy: "#D42E20",
};

export const fonts = {
  body: "RedHatDisplay_500Medium",
  strong: "RedHatDisplay_700Bold",
  display: "RedHatDisplay_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });

/** Figures of one width, so times and prices stand in straight columns. */
export const figures = { fontVariant: ["tabular-nums" as const] };
