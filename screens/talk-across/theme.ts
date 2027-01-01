import { Platform } from "react-native";

/** Change the look here: one colour for each side of the table. */
export const colors = {
  tomato: "#FF5B43",
  onTomato: "#3A0A05",
  ice: "#CDE8F4",
  onIce: "#10293A",
  /** The page that is held up, also in the dark. */
  night: "#0F1E2A",
  line: "#A9CFE1",
};

export const fonts = {
  body: "PlusJakartaSans_500Medium",
  strong: "PlusJakartaSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
