import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  page: "#FFFFFF",
  ink: "#24332B",
  muted: "#5A675F",
  bar: "#E4E8E2",
  onInk: "#FFFFFF",
};

/** One room per tile colour: the left wall, the lit right wall, the floor, and a shadow on it. */
export const rooms = {
  pistachio: { tile: "#D2E4B4", side: "#C3D8A1", floor: "#B0C98A", shade: "#94AF6C" },
  pink: { tile: "#F8D0D7", side: "#F1BFC8", floor: "#E8ABB7", shade: "#D18E9C" },
  sky: { tile: "#C8E2F3", side: "#B4D5EB", floor: "#9DC4DF", shade: "#7DA8C6" },
};
export type RoomName = keyof typeof rooms;

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  bold: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
