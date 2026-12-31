import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  chalk: "#F6F5EE",
  line: "#DEDDD0",
  white: "#FFFFFF",
  moss: "#4B5E2C",
  mossPale: "#E3E8D3",
  ink: "#26301A",
  muted: "#626A56",
  cornflower: "#5F83E3",
};

export const fonts = {
  /** Everything you write, and the dates. */
  page: "Newsreader_400Regular",
  pageBold: "Newsreader_500Medium",
  /** Buttons and small words. */
  body: "InstrumentSans_500Medium",
  bold: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
