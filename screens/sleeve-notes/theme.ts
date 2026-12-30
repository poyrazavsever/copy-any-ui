import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  ink: "#181C18",
  inkSoft: "#2F362E",
  paper: "#F5F3EA",
  pistachio: "#CBE09F",
  moss: "#7B9A5B",
  lilac: "#C9B8F3",
  /** The rest of the line in the lilac player. */
  lilacDeep: "#9F8AD6",
  muted: "#5D645A",
  onInkMuted: "#A9B0A4",
  line: "#DEDCCF",
};

export const fonts = {
  body: "Epilogue_400Regular",
  medium: "Epilogue_500Medium",
  bold: "Epilogue_700Bold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
