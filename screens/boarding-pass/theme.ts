import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  white: "#FFFFFF",
  pink: "#FBE3EB",
  pinkDeep: "#F3C6D6",
  violet: "#5B34D6",
  violetDeep: "#4522B4",
  ink: "#27124F",
  muted: "#6B5B8A",
  onViolet: "#FFFFFF",
  onVioletMuted: "#DCD0FB",
};

/** The colour of the page follows the hour of the flight. */
export const lights = {
  morning: {
    ground: "#FBE3EB",
    text: "#27124F",
    quiet: "#6B4F7E",
    line: "#D79DB8",
    plane: "#5B34D6",
  },
  day: { ground: "#5B34D6", text: "#FFFFFF", quiet: "#E3D9FC", line: "#9C82EC", plane: "#FBD3E0" },
  night: {
    ground: "#1E0D40",
    text: "#FFFFFF",
    quiet: "#CDBDEB",
    line: "#5A4490",
    plane: "#F6B7CD",
  },
};
export const LIGHTS = ["morning", "day", "night"] as const;
export type Light = (typeof LIGHTS)[number];

export const fonts = {
  body: "Lexend_400Regular",
  medium: "Lexend_500Medium",
  bold: "Lexend_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
