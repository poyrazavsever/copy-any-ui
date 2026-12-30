import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  /** White words stay readable on every sky below, so keep new skies about this deep. */
  words: "#FFFFFF",
  sun: "#FFE27A",
  moon: "#F4EFD9",
  /** Laid over the clouds when it rains and at night. */
  shade: "#1B2443",
  rain: "#DCE8FF",
};

/** The sky from top to bottom at certain hours. Between two of them, one fades into the other. */
export const SKIES: { at: number; from: string; to: string }[] = [
  { at: 6, from: "#4B4A8F", to: "#B4506A" },
  { at: 8.5, from: "#2A63B4", to: "#3D74AE" },
  { at: 13, from: "#0F62CE", to: "#2375C4" },
  { at: 16, from: "#2A5FB4", to: "#6E68A0" },
  { at: 17.5, from: "#53498F", to: "#BF4D2E" },
  { at: 19, from: "#3C4270", to: "#77506F" },
  { at: 21, from: "#182148", to: "#33406F" },
  { at: 23, from: "#0A1230", to: "#1A2A5C" },
];

export const fonts = {
  body: "PlusJakartaSans_500Medium",
  bold: "PlusJakartaSans_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
