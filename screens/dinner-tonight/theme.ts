import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  background: "#CBB8F4",
  ink: "#2B1244",
  muted: "#523A70",
  line: "#AE97DF",
  onInk: "#F6F0FF",
};

export const fonts = {
  body: "Epilogue_500Medium",
  bold: "Epilogue_700Bold",
  display: "Epilogue_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
