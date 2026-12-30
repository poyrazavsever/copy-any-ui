import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#22132F",
  hill: "#35214A",
  bar: "#1A0D26",
  line: "#4A3462",
  orange: "#FF8A3D",
  onOrange: "#2B1207",
  cream: "#FBEBD3",
  muted: "#C3B0D3",
};

export const fonts = {
  body: "Sora_400Regular",
  medium: "Sora_600SemiBold",
  bold: "Sora_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
