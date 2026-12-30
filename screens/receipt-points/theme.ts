import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  pink: "#FF5C9A",
  pinkLight: "#FFD3E3",
  tomato: "#E63A1E",
  white: "#FFFFFF",
  ink: "#470A20",
  muted: "#85495F",
  line: "#F1DCE4",
};

export const fonts = {
  body: "Epilogue_500Medium",
  bold: "Epilogue_700Bold",
  black: "Epilogue_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
