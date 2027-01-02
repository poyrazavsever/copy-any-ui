import { Platform } from "react-native";
import type { Kind } from "./plan";

/** Change the look here. */
export const colors = {
  coral: "#FF6148",
  teal: "#0C5C5F",
  yellow: "#FFE27A",
  ink: "#10292C",
  muted: "#4A6063",
  white: "#FFFFFF",
  line: "#D5DEDE",
};

/** One look per kind of step: `fill` drains away, `empty` is what it leaves behind. */
export const phases: Record<Kind, { fill: string; empty: string; ink: string }> = {
  ready: { fill: colors.yellow, empty: "#FFF8DC", ink: colors.ink },
  work: { fill: colors.coral, empty: "#FFCDC1", ink: colors.ink },
  rest: { fill: colors.teal, empty: "#07393C", ink: colors.white },
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
