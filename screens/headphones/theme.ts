import { Platform } from "react-native";

/**
 * Change the look here. The screen blends from day to night, so for a moment the text sits on
 * the colour between them. Keep it large and bold: there it reads at 3 to 1, elsewhere far above.
 */
export const colors = {
  day: "#FFD21F",
  night: "#14130F",
  onDay: "#1C1908",
  onNight: "#FFD21F",
  grooveDay: "#EDB900",
  grooveNight: "#2B2920",
};

export const fonts = {
  bold: "Sora_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
