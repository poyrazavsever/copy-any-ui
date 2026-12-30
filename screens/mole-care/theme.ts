import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  lilac: "#D8CBF3",
  lilacDeep: "#B7A2E4",
  mist: "#EFE9FB",
  white: "#FFFFFF",
  rust: "#B9481B",
  /** Small orange words on lilac. */
  rustDeep: "#8A3210",
  ink: "#33264F",
  muted: "#675A85",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
