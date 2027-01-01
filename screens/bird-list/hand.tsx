import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "./theme";

/** A grown-up hand in centimetres, wrist to fingertip. */
export const HAND = { wide: 13.4, high: 18.6 };
const FINGERS = "M5.300 10L4.800 3.400M7.500 10V1M9.700 10L10 2.300M11.700 11L12.400 5.400";

export function Hand({ perCm }: { perCm: number }) {
  return (
    <Svg
      width={HAND.wide * perCm}
      height={HAND.high * perCm}
      viewBox={`0 0 ${HAND.wide} ${HAND.high}`}
    >
      <Path d={FINGERS} stroke={colors.skyDeep} strokeWidth={1.75} strokeLinecap="round" />
      <Path
        d="M6.300 15.500L1.300 10.600"
        stroke={colors.skyDeep}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path d="M5 14L6.200 18.600H10.800L12 14Z" fill={colors.skyDeep} />
      <Rect x={4.4} y={8.5} width={8.2} height={8} rx={2.2} fill={colors.skyDeep} />
    </Svg>
  );
}
