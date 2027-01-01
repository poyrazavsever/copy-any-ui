import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  mint: "#DDF4E8",
  ground: "#C9EBDB",
  mintDeep: "#A9DBC4",
  water: "#A9DCE0",
  white: "#FFFFFF",
  petrol: "#0E5660",
  petrolLight: "#3E8C95",
  night: "#052D34",
  nightSoft: "#0D424B",
  pink: "#FF4D94",
  pinkLight: "#FF9CC4",
  pinkDeep: "#E93580",
  ink: "#052D34",
  onNight: "#FFFFFF",
  onNightMuted: "#A9CDCB",
};

export const fonts = {
  body: "Sora_400Regular",
  strong: "Sora_600SemiBold",
  heavy: "Sora_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
