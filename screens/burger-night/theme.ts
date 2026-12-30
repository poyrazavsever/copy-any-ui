import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#1A110B",
  raised: "#2B1E15",
  line: "#3A2B20",
  mustard: "#EDB021",
  onMustard: "#24160C",
  cream: "#F7EBDA",
  muted: "#BBA48F",
};

export const fonts = {
  display: "BigShoulders_800ExtraBold",
  body: "HankenGrotesk_500Medium",
  bold: "HankenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
