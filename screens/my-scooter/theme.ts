import { Platform } from "react-native";

/** Change the look here. The ride is cobalt, the lock is night, the care page is white. */
export const colors = {
  cobalt: "#1738D6",
  cobaltDeep: "#102BAE",
  onCobalt: "#D9E1FF",
  night: "#0B1440",
  nightSoft: "#1D2A68",
  onNight: "#BAC5F0",
  white: "#FFFFFF",
  pale: "#EBEFFD",
  line: "#DCE2F4",
  ink: "#121B47",
  muted: "#566089",
  yellow: "#FFD91A",
};

export const fonts = {
  body: "Onest_500Medium",
  bold: "Onest_700Bold",
  heavy: "Onest_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
