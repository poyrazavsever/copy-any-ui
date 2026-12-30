import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ground: "#1B7468",
  onGround: "#FFF6E6",
  paper: "#FFF6E6",
  ink: "#1A1F4B",
  muted: "#62637F",
  stub: "#1A1F4B",
  onStub: "#FFF6E6",
};

export const fonts = {
  body: "RedHatDisplay_600SemiBold",
  bold: "RedHatDisplay_800ExtraBold",
  display: "RedHatDisplay_900Black",
  mono: "RedHatMono_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
