import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Line } from "react-native-svg";
import { colors } from "./theme";

const SPOKES = [0, 72, 144, 216, 288].map((degrees) => {
  const turn = ((degrees - 90) * Math.PI) / 180;
  return { degrees, x: 100 + Math.cos(turn) * 62, y: 100 + Math.sin(turn) * 62 };
});
/** How far a soft tyre sinks, as a part of the wheel. */
const SINK = 0.05;

/** The front wheel, close. Soft, it sinks and the road cuts it flat; pumped up, it rises. */
export function Wheel({ size, soft }: { size: number; soft: boolean }) {
  const still = useReducedMotion();
  const sink = useSharedValue(soft ? 1 : 0);

  useEffect(() => {
    const to = soft ? 1 : 0;
    sink.set(still ? to : withSpring(to, { stiffness: 170, damping: 22 }));
  }, [soft, still, sink]);

  const move = useAnimatedStyle(() => ({
    transform: [{ translateY: sink.get() * size * SINK }],
  }));

  return (
    <View aria-hidden style={[styles.road, { width: size, height: size }]}>
      <Animated.View style={move}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Circle
            cx={100}
            cy={100}
            r={84}
            fill={colors.pale}
            stroke={colors.ink}
            strokeWidth={32}
          />
          {SPOKES.map((spoke) => (
            <Line
              key={spoke.degrees}
              x1={100}
              y1={100}
              x2={spoke.x}
              y2={spoke.y}
              stroke={colors.cobalt}
              strokeWidth={15}
            />
          ))}
          <Circle cx={100} cy={100} r={63} fill="none" stroke={colors.cobalt} strokeWidth={11} />
          <Circle cx={100} cy={100} r={21} fill={colors.cobalt} />
          <Circle cx={100} cy={100} r={7} fill={colors.white} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ road: { overflow: "hidden" } });
