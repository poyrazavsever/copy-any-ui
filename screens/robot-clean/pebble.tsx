import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { colors } from "./theme";

/** The robot from above, nose down. Its side brush turns while it works. */
export function Pebble({ size, working }: { size: number; working: boolean }) {
  const still = useReducedMotion();
  const turn = useSharedValue(0);

  useEffect(() => {
    if (working && !still) {
      turn.set(0);
      turn.set(withRepeat(withTiming(1, { duration: 700, easing: Easing.linear }), -1));
    }
    return () => cancelAnimation(turn);
  }, [working, still, turn]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const brush = size * 0.34;

  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Animated.View
        style={[
          styles.brush,
          { left: size * 0.04, top: size * 0.7, width: brush, height: brush },
          spin,
        ]}
      >
        <Svg width={brush} height={brush} viewBox="-17 -17 34 34">
          {[0, 120, 240].map((angle) => (
            <Path
              key={angle}
              d="M0 0C4 -5 4 -10 1 -16"
              stroke={colors.brush}
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
              transform={`rotate(${angle})`}
            />
          ))}
        </Svg>
      </Animated.View>
      <Svg width={size} height={size} viewBox="0 0 200 200" style={StyleSheet.absoluteFill}>
        <Circle
          cx={100}
          cy={100}
          r={92}
          fill={colors.shell}
          stroke={colors.shellEdge}
          strokeWidth={2}
        />
        {/* The bumper wraps the front half. */}
        <Path d="M8 104A92 92 0 0 0 192 104L181 104A81 81 0 0 1 19 104Z" fill={colors.bumper} />
        <Circle cx={100} cy={100} r={62} fill="none" stroke={colors.detail} strokeWidth={2} />
        <G>
          <Circle cx={100} cy={112} r={26} fill={colors.bumper} />
          <Circle
            cx={100}
            cy={112}
            r={17}
            fill={colors.wall}
            stroke={colors.brush}
            strokeWidth={2}
          />
        </G>
        <Rect
          x={84}
          y={55}
          width={32}
          height={12}
          rx={6}
          fill={working ? colors.grass : colors.detail}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ brush: { position: "absolute" } });
