import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  bone: "#F4F0E7",
  ink: "#1C1B1F",
  muted: "#5F5B57",
  faint: "#8A847C",
  line: "#D8D1C3",
  blue: "#1B3FD1",
  onBlue: "#FFFFFF",
};

export const fonts = {
  display: "Newsreader_700Bold",
  title: "Newsreader_600SemiBold",
  read: "Newsreader_400Regular",
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
