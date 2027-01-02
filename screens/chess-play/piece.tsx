import { memo } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import type { Kind } from "./rules";
import { colors } from "./theme";

/** Six outlines on a field of 40 by 40. They share one foot, so they stand on the same line. */
const FOOT = "M10.5 31.5h19a2 2 0 0 1 2 2v1.5a1 1 0 0 1-1 1h-21a1 1 0 0 1-1-1v-1.5a2 2 0 0 1 2-2Z";
const SHAPES: Record<Kind, string> = {
  p: "M20 8.5a5.6 5.6 0 0 1 3.4 10c.4 5 2 9.4 4.6 13H12c2.600-3.600 4.200-8 4.600-13a5.600 5.600 0 0 1 3.400-10Z",
  r: "M11 7h4.500v3.500h2.500V7h4v3.500h2.500V7H29v8l-3 3 1.500 13.500h-15L14 18l-3-3Z",
  n: "M12.500 31.500c0-6 5.500-8 6.300-13-2 2-4.300 2-6 3.500-2 1.700-4.600-.3-3.800-2.800 1.200-3.700 3-7.200 6.500-9.700L16 5.500l4.200 2.700c6.800 1 10.800 7 10.800 14.300 0 3.200-.700 6-1.800 9Z",
  b: "M20 5c5.500 4.300 7.800 9.300 4.800 14.500h-.6c.2 4.700 1.600 8.700 4.300 12h-17c2.700-3.300 4.100-7.300 4.300-12h-.6C12.200 14.300 14.500 9.300 20 5Z",
  q: "M8 11l6 6 1.800-10 4.200 8.500L24.200 7 26 17l6-6-4.500 20.500h-15Z",
  k: "M18.300 4h3.400v3h3v3.300h-3V14c5-2.500 10-.3 9.600 4.700-.3 4.300-3.300 7.800-3.800 12.800h-15c-.5-5-3.500-8.500-3.800-12.800C8.300 13.700 13.300 11.500 18.300 14v-3.700h-3V7h3Z",
};
/** One inner line gives a figure away at a glance. */
const LINES: Partial<Record<Kind, string>> = {
  b: "M20 10.500v5M17.500 13h5",
  r: "M14.300 18h11.400",
  q: "M13.300 27.500h13.400",
  k: "M13.300 27.500h13.400",
};

type Props = { kind: Kind; white: boolean; size: number; fill?: string; edge?: string };

export const Figure = memo(function Figure({ kind, white, size, fill, edge }: Props) {
  const body = fill ?? (white ? colors.white : colors.aubergine);
  const line = edge ?? (white ? colors.aubergine : colors.ivory);
  const rim = {
    fill: body,
    stroke: white ? line : body,
    strokeWidth: 1.5,
    strokeLinejoin: "round" as const,
  };
  return (
    <Svg width={size} height={size} viewBox="1.5 2.5 37 37">
      <Path d={SHAPES[kind]} {...rim} />
      <Path d={FOOT} {...rim} />
      {LINES[kind] && (
        <Path d={LINES[kind]} fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" />
      )}
      {kind === "n" && <Circle cx={18.2} cy={13.3} r={1.3} fill={line} />}
    </Svg>
  );
});
