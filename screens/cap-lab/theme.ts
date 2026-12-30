import { Platform } from "react-native";

/** Change the look here. The bright colours come from the caps in data.ts. */
export const colors = {
  paper: "#F4F3F0",
  ink: "#1C2029",
  muted: "#5B606C",
  night: "#15181F",
  white: "#FFFFFF",
  onNight: "#B4B9C4",
  line: "#3B404C",
};

export const fonts = {
  body: "Epilogue_500Medium",
  bold: "Epilogue_700Bold",
  heavy: "Epilogue_900Black",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
