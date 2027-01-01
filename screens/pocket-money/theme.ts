import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  green: "#1B7F3F",
  /** The empty places on the wish page. */
  greenDeep: "#12622F",
  red: "#DB2B22",
  redDeep: "#9E1610",
  gold: "#F7C343",
  goldDeep: "#E5A91F",
  silver: "#F1F2EC",
  paper: "#CFE8CF",
  ink: "#1F2E25",
  muted: "#56655B",
  line: "#E4E9E3",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  strong: "Nunito_800ExtraBold",
  head: "Nunito_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
