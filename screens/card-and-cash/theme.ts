import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#FAF8F1",
  forest: "#143D2B",
  /** Lines and quiet buttons on the forest ground. */
  forestLight: "#2C5A44",
  onForest: "#FAF8F1",
  onForestMuted: "#B9CDBF",
  butter: "#F7D56E",
  butterDeep: "#EBC24A",
  ink: "#1B2B22",
  muted: "#5E6B62",
  line: "#E4E0D2",
  tint: "#ECEADD",
  plus: "#1F7046",
  frost: "#DDE5E0",
};

export const fonts = {
  body: "InstrumentSans_400Regular",
  medium: "InstrumentSans_500Medium",
  bold: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
