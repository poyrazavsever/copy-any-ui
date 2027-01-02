import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

/** What lies outside: a sky and two hills with one tree. */
export function Outside({ width, height }: { width: number; height: number }) {
  if (width <= 0 || height <= 0) return null;
  const x = (part: number) => (part * width).toFixed(1);
  const y = (part: number) => (part * height).toFixed(1);
  const crown = Math.min(width, height) * 0.13;
  return (
    <View aria-hidden>
      <Svg width={width} height={height}>
        <Path
          d={`M0 ${y(0.56)} C${x(0.25)} ${y(0.3)} ${x(0.5)} ${y(0.34)} ${x(1)} ${y(0.66)} V${y(1)} H0 Z`}
          fill={colors.farHill}
        />
        <Path
          d={`M${x(0.74)} ${y(0.72)} V${y(0.4)}`}
          stroke={colors.ink}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Circle cx={x(0.74)} cy={y(0.36)} r={crown} fill={colors.nearHill} />
        <Path
          d={`M0 ${y(0.84)} C${x(0.3)} ${y(0.8)} ${x(0.55)} ${y(0.52)} ${x(1)} ${y(0.62)} V${y(1)} H0 Z`}
          fill={colors.nearHill}
        />
      </Svg>
    </View>
  );
}
