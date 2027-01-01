import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#101B3F",
  block: "#1A2957",
  street: "#2B3D78",
  river: "#0A1230",
  onNight: "#FFFFFF",
  onNightMuted: "#B9C3E6",
  lime: "#D6F74C",
  limeDeep: "#BFE22F",
  white: "#FFFFFF",
  ink: "#101B3F",
  muted: "#5A6487",
  line: "#E3E6EF",
  pale: "#F0F2F7",
};

export const fonts = {
  body: "Geist_400Regular",
  medium: "Geist_500Medium",
  strong: "Geist_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
