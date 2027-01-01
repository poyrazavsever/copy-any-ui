import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  petrol: "#0C4A56",
  copper: "#B4561F",
  mist: "#E4EFF0",
  glass: "#A9CCD1",
  muted: "#4A666C",
  grounds: "#4A2616",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  strong: "Nunito_800ExtraBold",
  big: "Nunito_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
