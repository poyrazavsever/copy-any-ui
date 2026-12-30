import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ground: "#E8ECEF",
  floor: "#FFFFFF",
  picked: "#DDF0D6",
  cleaned: "#93CE7C",
  grass: "#27802E",
  onGrass: "#FFFFFF",
  ink: "#1F2B30",
  muted: "#55636A",
  line: "#CDD5DA",
  wall: "#3B4A51",
  /** The robot. */
  shell: "#FBFCFC",
  shellEdge: "#C3CCD1",
  bumper: "#3B4A51",
  detail: "#DCE2E6",
  brush: "#7D8B92",
};

export const fonts = {
  body: "Geist_400Regular",
  medium: "Geist_500Medium",
  bold: "Geist_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
