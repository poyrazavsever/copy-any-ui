import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  cool: "#EEF3F3",
  line: "#D3DDDE",
  mist: "#B9D3D5",
  teal: "#4E9296",
  petrol: "#0B3A40",
  petrolSoft: "#16515A",
  glassDark: "#08292E",
  fresh: "#D8F03C",
  freshDeep: "#C2DB22",
  ink: "#0B2A2F",
  muted: "#51696D",
  onPetrolMuted: "#B3CCCE",
  red: "#E2482D",
};

export const fonts = {
  body: "InstrumentSans_500Medium",
  strong: "InstrumentSans_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
