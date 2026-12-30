import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  paper: "#FFFFFF",
  ink: "#161616",
  muted: "#5F5F5F",
  dark: "#121212",
  onDark: "#FFFFFF",
  onDarkMuted: "#D2D2D2",
  /** Lies over photos so white words stay readable. */
  shade: "#12121285",
  square: "#FFFFFF66",
  key: "#2A2A2A",
  orange: "#FF6A1F",
};

export const fonts = {
  body: "BigShoulders_600SemiBold",
  bold: "BigShoulders_700Bold",
  display: "BigShoulders_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
