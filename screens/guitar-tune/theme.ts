import { Platform } from "react-native";

/** Change the look here. Orange is the string you are on, and nothing else. */
export const colors = {
  night: "#0A1411",
  /** A step up from the night: pressed rows and the neck of the guitar. */
  moss: "#16241F",
  line: "#2D3F38",
  bone: "#F2ECDE",
  muted: "#9DAAA2",
  orange: "#FF7A1A",
  /** The dark between the turns of a wound string. */
  winding: "#4D5953",
  windingLit: "#8A3F08",
  /** Words on the orange field and on bone. */
  onBright: "#14100A",
  /** Orange that can be read on bone. */
  rust: "#A33C00",
};

export const fonts = {
  wide: "Syne_800ExtraBold",
  strong: "Sora_600SemiBold",
  body: "Sora_400Regular",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
