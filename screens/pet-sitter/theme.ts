import { Platform } from "react-native";

/** Change the look here. Red is for the lead only. */
export const colors = {
  sky: "#BDE0F6",
  skyPale: "#E6F3FB",
  white: "#FFFFFF",
  chestnut: "#6A3420",
  muted: "#7A5F53",
  rule: "#EADFD8",
  lead: "#E2382B",
  grass: "#CFE3C4",
  tree: "#8DB67F",
  block: "#E9E5E0",
};

export const fonts = {
  body: "BricolageGrotesque_500Medium",
  strong: "BricolageGrotesque_700Bold",
  big: "BricolageGrotesque_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
