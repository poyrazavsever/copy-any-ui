import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  graphite: "#1E2224",
  street: "#3E4548",
  park: "#2A3230",
  paper: "#F6F4EE",
  amber: "#FFB224",
  onGraphite: "#F6F4EE",
  onGraphiteMuted: "#B4BBBD",
  ink: "#1E2224",
  muted: "#5C6468",
  line: "#DDD9CE",
};

export const fonts = {
  body: "Sora_400Regular",
  medium: "Sora_500Medium",
  bold: "Sora_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
