import Svg, { Path } from "react-native-svg";

/** An airliner from the side, nose to the right. */
export const PLANE = { long: 104, high: 40 };

export function Plane({ width, body, wing }: { width: number; body: string; wing: string }) {
  return (
    <Svg
      width={width}
      height={(width * PLANE.high) / PLANE.long}
      viewBox={`0 0 ${PLANE.long} ${PLANE.high}`}
    >
      <Path d="M3 1H10Q12 1 13.2 2.600L24 16H8Z" fill={wing} />
      <Path
        d="M5 14H82Q92 14 98.500 18.200Q103 21.300 98 23.400Q91 26 82 26H40Q24 25.500 5 18Q2.500 14 5 14Z"
        fill={body}
      />
      <Path d="M45 20.500H64L46 36.800Q45 38 43.300 38H38.500Q37 38 37.500 36.700Z" fill={wing} />
      <Path d="M9 16.500H22L10 22.500Q8.500 23 7 23H4.500Q3.500 23 4 22Z" fill={wing} />
      <Path d="M88 16.600Q92 17.300 94.800 19.300H87Q86 19.300 86.400 18.300Z" fill={wing} />
    </Svg>
  );
}
