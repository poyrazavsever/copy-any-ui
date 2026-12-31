import { Platform } from "react-native";

/** Change the look here. The colour of each person is in data.ts. */
export const colors = {
  white: "#FAF8F5",
  sand: "#EFEAE3",
  line: "#E2DBD1",
  ink: "#35221A",
  muted: "#71615A",
  onInk: "#FAF8F5",
};

export const fonts = {
  body: "BricolageGrotesque_500Medium",
  bold: "BricolageGrotesque_700Bold",
  heavy: "BricolageGrotesque_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
