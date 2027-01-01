import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  grass: "#DDE5BC",
  grassDeep: "#C2CE98",
  track: "#F2EFDC",
  paper: "#F7F7EA",
  pine: "#17382B",
  pineSoft: "#2A5241",
  tree: "#2E6048",
  lake: "#7FB9BE",
  lakeDeep: "#5FA3AB",
  orange: "#FF7A1F",
  orangeDeep: "#E8640A",
  faded: "#F0C597",
  muted: "#4F6355",
  onPineMuted: "#BFCFBF",
};

export const fonts = {
  body: "FamiljenGrotesk_500Medium",
  strong: "FamiljenGrotesk_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
