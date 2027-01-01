import { Platform } from "react-native";

/** Change the look here. The ground stays neutral, so the wall is the only colour. */
export const colors = {
  floor: "#F3F2EF",
  sunk: "#E4E2DD",
  ink: "#211D1B",
  muted: "#625C57",
  white: "#FFFFFF",
  sofa: "#EFEBE2",
  sofaShade: "#D9D2C4",
  metal: "#D5D4CF",
  metalDark: "#B4B2AB",
};

export const fonts = {
  body: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  head: "Outfit_600SemiBold",
};

/** Android puts extra space above and below text; without it lines sit where they are drawn. */
export const tight = Platform.select({ android: { includeFontPadding: false }, default: {} });

type Rgb = [number, number, number];

const rgb = (hex: string): Rgb => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];

const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((one) => {
    const part = one / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** What the room light lays over everything: a colour and how strong it is. */
export type Veil = { color: string; strength: number };

/** Ink or white, whichever reads better on this paint in this light. */
export function wordsOn(paint: string, veil?: Veil) {
  const over = veil ? rgb(veil.color) : [0, 0, 0];
  const strength = veil?.strength ?? 0;
  const seen = rgb(paint).map((one, i) => one + ((over[i] ?? 0) - one) * strength) as Rgb;
  const light = luminance(seen) + 0.05;
  const onInk = light / (luminance(rgb(colors.ink)) + 0.05);
  return onInk > 1.05 / light ? colors.ink : colors.white;
}
