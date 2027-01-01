import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ground: "#0D1713",
  raised: "#1A2923",
  line: "#2A3B34",
  /** The part of the wave you have not heard. */
  ahead: "#4B6258",
  paper: "#F4F1E7",
  /** Quiet words on the ground. */
  mist: "#A3B2A9",
  /** Words on paper. */
  ink: "#14221C",
  inkSoft: "#4E5C55",
  red: "#EE3F2B",
  blue: "#2F5BEA",
  yellow: "#FFC629",
};

export const fonts = {
  heavy: "Epilogue_800ExtraBold",
  bold: "Epilogue_700Bold",
  body: "Epilogue_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
