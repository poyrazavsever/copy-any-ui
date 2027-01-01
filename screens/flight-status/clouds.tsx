import Svg, { Circle, G, Rect } from "react-native-svg";
import { colors } from "./theme";

/** Centre and size of each puff, on a picture 390 wide and 90 high. */
const FAR = [
  [20, 62, 40],
  [86, 50, 34],
  [150, 62, 44],
  [236, 52, 40],
  [306, 64, 36],
  [368, 46, 42],
];
const NEAR = [
  [-6, 86, 36],
  [52, 78, 30],
  [108, 88, 34],
  [176, 80, 28],
  [228, 90, 36],
  [292, 78, 32],
  [346, 88, 30],
  [396, 78, 32],
];

/** The top of the clouds. Everything below it stands on white. */
export function Clouds({ width }: { width: number }) {
  return (
    <Svg width={width} height={(width * 90) / 390} viewBox="0 0 390 90">
      <G fill={colors.skyFar}>
        <Rect y={60} width={390} height={30} />
        {FAR.map(([x, y, r]) => (
          <Circle key={x} cx={x} cy={y} r={r} />
        ))}
      </G>
      <G fill={colors.cloud}>
        {NEAR.map(([x, y, r]) => (
          <Circle key={x} cx={x} cy={y} r={r} />
        ))}
      </G>
    </Svg>
  );
}
