import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  sky: "#DCEBF8",
  skyDeep: "#C3DAEE",
  white: "#FFFFFF",
  navy: "#14284B",
  muted: "#475A7C",
  tomato: "#D43822",
  blue: "#2B74C9",
};

/** Colours a medicine can have in the drawings. */
export const PILLS = [
  { name: "Red", hex: "#D43822" },
  { name: "Blue", hex: "#2B74C9" },
  { name: "Yellow", hex: "#F2B632" },
  { name: "Green", hex: "#2E8B67" },
];

export const fonts = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
