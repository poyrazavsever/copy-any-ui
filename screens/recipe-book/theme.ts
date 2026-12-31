import { Platform } from "react-native";

/** Change the look here. The ground behind each plate is in data.ts. */
export const colors = {
  cream: "#FFF7DF",
  butter: "#FFD45E",
  olive: "#30340F",
  muted: "#5F6138",
  faint: "#8B8C63",
  line: "#E9DDB4",
  tomato: "#C8371B",
  onDark: "#FFF7DF",
};

export const fonts = {
  display: "DMSerifDisplay_400Regular",
  body: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
