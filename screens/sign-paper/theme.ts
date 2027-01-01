import { Platform } from "react-native";

/** Change the look here: warm grey-white, ink blue for what you do, seal red for what is signed. */
export const colors = {
  desk: "#E7E3DB",
  paper: "#FDFCF9",
  note: "#DCE3F3",
  ink: "#26252B",
  muted: "#5F5C5A",
  line: "#C9C3B8",
  blue: "#1D3A8F",
  red: "#B2222B",
  white: "#FFFFFF",
};

/** The paper speaks in a serif, the app in a plain sans. */
export const fonts = {
  paper: "Newsreader_400Regular",
  paperStrong: "Newsreader_600SemiBold",
  paperTyped: "Newsreader_500Medium_Italic",
  body: "DMSans_400Regular",
  strong: "DMSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
