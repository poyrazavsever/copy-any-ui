import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  water: "#55D3DC",
  white: "#FFFFFF",
  ink: "#06212C",
  muted: "#48626C",
  mist: "#E6F4F6",
  /** The line on the floor of the dark pool. */
  floor: "#0E4353",
  onInk: "#BFE3E8",
  red: "#D9291F",
};

export const fonts = {
  body: "Sora_400Regular",
  strong: "Sora_600SemiBold",
  number: "Sora_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
