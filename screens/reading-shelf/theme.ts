import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#151C36",
  nightSoft: "#2C3761",
  onNight: "#F8F4EA",
  onNightMuted: "#B4BCDA",
  paper: "#F8F4EA",
  paperDeep: "#E7DFCC",
  coral: "#F37B61",
  coralDeep: "#C2432B",
  ink: "#1B2341",
  muted: "#5C6280",
  blue: "#5067C0",
  pale: "#BECAF0",
};

export const fonts = {
  title: "YoungSerif_400Regular",
  body: "DMSans_400Regular",
  medium: "DMSans_500Medium",
  bold: "DMSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
