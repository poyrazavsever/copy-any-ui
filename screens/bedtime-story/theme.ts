import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#08191C",
  ground: "#0C2529",
  /** A wall with the lamp on. */
  wall: "#1C4A4B",
  lit: "#4E6A55",
  lamp: "#FFCB66",
  lampOff: "#3A5552",
  moon: "#F2E4BE",
  cream: "#F6EBD2",
  quiet: "#AEBFB6",
};

export const fonts = {
  /** Only the story is set in this one. */
  story: "Newsreader_500Medium",
  body: "Onest_500Medium",
  strong: "Onest_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
