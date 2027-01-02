import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#E3ECDD",
  hill: "#B9CDB4",
  /** One colour for every two metres, from the surface down. */
  water: ["#34806B", "#2A7273", "#1F5F71", "#174B66", "#123853"],
  bed: "#0A2233",
  deep: "#0F2F47",
  deepLine: "#35566F",
  onDeep: "#C4D5DD",
  reed: "#F2C230",
  reedDown: "#DDAE1C",
  reedStem: "#4F7A45",
  white: "#FFFFFF",
  ink: "#0F2A3D",
  inkSoft: "#4C6373",
  line: "#D5DEE2",
};

export const fonts = {
  body: "IBMPlexSans_500Medium",
  strong: "IBMPlexSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
