import { Platform } from "react-native";

/** Change the look here. Night is for the page you use in the dark, day for looking back. */
export const night = {
  ground: "#33265A",
  asleep: "#211840",
  bar: "#463773",
  text: "#FFF6EF",
  quiet: "#C9BBF0",
};

export const day = {
  ground: "#FDEBDF",
  band: "#F8D5C0",
  ahead: "#FBE2D3",
  ink: "#35264F",
  quiet: "#6E5A78",
};

/** The three things a day is made of, light for the night page and strong for the day pages. */
export const things = {
  sleep: { light: "#CBBAFA", strong: "#6A53B8" },
  feed: { light: "#FFB48A", strong: "#D9622B" },
  nappy: { light: "#F9E2A6", strong: "#8A6A18" },
};

export const fonts = {
  body: "Fredoka_400Regular",
  bold: "Fredoka_500Medium",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
