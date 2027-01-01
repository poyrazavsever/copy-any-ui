import { Platform } from "react-native";

/** Change the look here: a grey desk, white paper, and one strong green for what goes on. */
export const colors = {
  desk: "#DDE1E1",
  deskDark: "#C9CFCF",
  paper: "#FFFFFF",
  ink: "#14201B",
  muted: "#4E5A56",
  green: "#00734D",
  /** The same green where it has to shine on the dark table. */
  bright: "#2BE39B",
  table: "#33393B",
  tableDark: "#262B2D",
  onTable: "#F2F5F4",
};

export const fonts = {
  body: "Onest_400Regular",
  medium: "Onest_500Medium",
  strong: "Onest_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
