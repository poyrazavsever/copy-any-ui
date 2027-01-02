import { Platform } from "react-native";

/** Change the look here: sand white, dark olive and the brass of an old room key. */
export const colors = {
  sand: "#F6F3EB",
  line: "#DDD8C8",
  ink: "#282A1B",
  muted: "#66654F",
  olive: "#282B1A",
  raised: "#393D27",
  edge: "#50543A",
  onOlive: "#F6F3EB",
  quiet: "#BDBC9F",
  brass: "#E8B53C",
  onBrass: "#282A1B",
};

export const fonts = {
  serif: "Newsreader_400Regular",
  body: "InstrumentSans_400Regular",
  strong: "InstrumentSans_600SemiBold",
};

/** Almost square everywhere, like a brass plate. */
export const radius = 5;

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
