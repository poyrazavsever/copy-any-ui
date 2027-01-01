import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  air: "#EBE8E1",
  sand: "#CDC4B1",
  sandDeep: "#BDB29B",
  sea: "#0F7B80",
  seaLight: "#3C9DA0",
  deep: "#0A4A50",
  night: "#073A40",
  ink: "#0B3137",
  muted: "#4C5F60",
  foam: "#F7F5F0",
  onDeep: "#B9D6D5",
  yellow: "#FFD60A",
  yellowDeep: "#F2C500",
};

export const fonts = {
  body: "Lexend_400Regular",
  medium: "Lexend_500Medium",
  strong: "Lexend_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
