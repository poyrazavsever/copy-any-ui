import { Platform } from "react-native";

/** Change the look here. */
export const colors = {
  night: "#12164B",
  /** The clock's face, and quiet things on the night pages. */
  face: "#1F2569",
  /** The night between the two hands. */
  sleep: "#4A57C4",
  /** Nights that were not so good, on the habits page. */
  dim: "#5D69C9",
  moon: "#FFD45E",
  pale: "#EFF1FF",
  paleSoft: "#B3BAEA",
  morning: "#FFF0C2",
  morningDeep: "#F8D984",
  ink: "#1A1F5C",
  inkMid: "#323B92",
  inkSoft: "#555782",
};

export const fonts = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });
