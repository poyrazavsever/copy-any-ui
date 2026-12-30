import { Platform } from "react-native";

/** Change the look here. Each member of the crew brings its own background, in index.tsx. */
export const colors = {
  ink: "#24163A",
  onInk: "#FFFFFF",
  spot: "rgba(255, 255, 255, 0.5)",
};

export const fonts = {
  bold: "Nunito_800ExtraBold",
  display: "Nunito_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
