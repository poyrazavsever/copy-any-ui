import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  slate: "#18212B",
  slateLight: "#2A3744",
  slateClear: "#18212B00",
  line: "#3A4856",
  snow: "#F3F6F8",
  muted: "#A9B7C4",
  orange: "#FF7A2F",
  onOrange: "#1B1108",
};

export const fonts = {
  giant: "BigShoulders_900Black",
  number: "BigShoulders_700Bold",
  body: "AlbertSans_400Regular",
  medium: "AlbertSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
