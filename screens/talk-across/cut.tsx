import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const STEP = 10;

type Props = {
  width: number;
  height: number;
  /** Where the two halves meet. */
  cut: SharedValue<number>;
  speaking: boolean;
  still: boolean;
};

/** The tomato half. Its edge is straight, and runs in waves while somebody speaks. */
export function CutLine({ width, height, cut, speaking, still }: Props) {
  const swing = useSharedValue(0);
  const phase = useSharedValue(0);
  const count = Math.ceil(width / STEP);

  useEffect(() => {
    const waves = speaking && !still;
    swing.set(withTiming(waves ? 1 : 0, { duration: waves ? 260 : 420 }));
    if (!waves) return;
    phase.set(0);
    phase.set(withRepeat(withTiming(Math.PI * 2, { duration: 1100, easing: Easing.linear }), -1));
    return () => cancelAnimation(phase);
  }, [speaking, still, swing, phase]);

  const edge = useAnimatedProps(() => {
    const y = cut.get();
    const high = swing.get() * 13;
    let d = `M0 0H${width}`;
    for (let index = count; index >= 0; index--) {
      const x = Math.min(width, index * STEP);
      const along = (x / width) * Math.PI * 2;
      // Two waves of different length, both whole per round, so the loop has no seam.
      const wave =
        Math.sin(along * 2 + phase.get()) * 0.6 + Math.sin(along * 3 - phase.get() * 2) * 0.4;
      d += `L${x} ${(y + wave * high).toFixed(1)}`;
    }
    return { d: `${d}Z` };
  });
  return (
    <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
      <AnimatedPath animatedProps={edge} fill={colors.tomato} />
    </Svg>
  );
}
