import { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

/** The record that sticks out of its sleeve. It turns while the song plays. */
export function Disc({ size, playing }: { size: number; playing: boolean }) {
  const still = useReducedMotion();
  const turn = useSharedValue(0);

  const spin = useFrameCallback((frame) => {
    turn.set((turn.get() + ((frame.timeSincePreviousFrame ?? 0) / 1000) * 60) % 360);
  }, false);
  useEffect(() => {
    spin.setActive(playing && !still);
    return () => spin.setActive(false);
  }, [playing, still, spin]);

  const move = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  return (
    <Animated.View style={[{ width: size, height: size }, move]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={100} fill={colors.brown} />
        <Circle cx={100} cy={100} r={84} stroke={colors.brownLine} strokeWidth={1} fill="none" />
        <Circle cx={100} cy={100} r={66} stroke={colors.brownLine} strokeWidth={1} fill="none" />
        <Circle cx={100} cy={100} r={38} fill={colors.teal} />
        {/* Half the label in another colour, so you can see it turn. */}
        <Path d="M62 100A38 38 0 0 1 138 100Z" fill={colors.cream} />
        <Circle cx={100} cy={100} r={5} fill={colors.brown} />
      </Svg>
    </Animated.View>
  );
}
