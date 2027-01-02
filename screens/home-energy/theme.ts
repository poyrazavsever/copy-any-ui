import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  evening: "#14296E",
  eveningDeep: "#0D1D54",
  eveningLine: "#3C529E",
  onEvening: "#FFFFFF",
  onEveningSoft: "#B9C6F0",
  sun: "#FFCB1F",
  mint: "#7DE8C2",
  paper: "#F7F9FB",
  mintPage: "#C4F1E0",
  mintRest: "#8FDCC1",
  ink: "#11235F",
  inkSoft: "#465480",
  rule: "#D5DBE8",
};

export const fonts = {
  body: "Sora_400Regular",
  medium: "Sora_500Medium",
  strong: "Sora_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
