import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { WAVE } from "./data";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const BOARD = 64;
const POINTS = 52;

/** How high the sea goes, from 0 to 1: it builds for the first minute, then it runs out. */
function swell(part: number) {
  "worklet";
  const top = 0.3;
  if (part < top) return 0.45 + 0.55 * Math.sin(((part / top) * Math.PI) / 2);
  return 0.05 + 0.95 * (0.5 + 0.5 * Math.cos(((part - top) / (1 - top)) * Math.PI));
}

function surface(x: number, roll: number, high: number, width: number) {
  "worklet";
  const at = (x / width) * Math.PI * 2;
  return (Math.sin(at * 0.85 - roll) * 0.72 + Math.sin(at * 1.7 - roll * 1.45 + 1) * 0.28) * high;
}

type Props = { width: number; height: number; seconds: number; running: boolean };

/** The urge as a wave. Put your thumb on the board and ride it until the sea is flat. */
export function Sea({ width, height, seconds, running }: Props) {
  const still = useReducedMotion();
  const roll = useSharedValue(0.6);
  const part = useSharedValue(seconds / WAVE);
  const board = useSharedValue(width * 0.5);
  const from = useSharedValue(0);
  const held = useSharedValue(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the sea runs on by itself between start and stop
  useEffect(() => {
    part.set(seconds / WAVE);
    if (running && !still)
      part.set(withTiming(1, { duration: (WAVE - seconds) * 1000, easing: Easing.linear }));
  }, [running, still, part]);

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    roll.set(roll.get() + Math.min(timeSincePreviousFrame ?? 16, 50) * 0.0011);
  }, false);
  useEffect(() => {
    frames.setActive(running && !still);
    return () => frames.setActive(false);
  }, [running, still, frames]);

  const tallest = Math.min(height * 0.3, 100);
  const high = useDerivedValue(() => swell(part.get()) * tallest);
  const middle = height * 0.5;

  const ride = usePanGesture({
    onActivate: () => {
      from.set(board.get());
      held.set(still ? 1 : withSpring(1));
    },
    onUpdate: (event) => {
      board.set(Math.min(Math.max(from.get() + event.translationX, BOARD / 2), width - BOARD / 2));
    },
    onFinalize: () => {
      held.set(still ? 0 : withSpring(0));
    },
  });

  const rider = useAnimatedStyle(() => {
    const x = board.get();
    const here = surface(x, roll.get(), high.get(), width);
    const slope = (surface(x + 12, roll.get(), high.get(), width) - here) / 12;
    return {
      transform: [
        { translateX: x - BOARD / 2 },
        { translateY: middle + here - BOARD + 4 },
        { rotate: `${Math.atan(slope)}rad` },
        { scale: 1 + held.get() * 0.14 },
      ],
    };
  });

  return (
    <GestureDetector gesture={ride}>
      <View aria-hidden style={{ width, height }}>
        <Svg width={width} height={height}>
          <Wave
            color={colors.waveFar}
            lift={-height * 0.07}
            late={1.7}
            {...{ roll, high, width, height, middle }}
          />
          <Wave color={colors.wave} lift={0} late={0} {...{ roll, high, width, height, middle }} />
        </Svg>
        <Animated.View style={[styles.rider, rider]}>
          <View style={styles.ball} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

type WaveProps = {
  color: string;
  lift: number;
  late: number;
  roll: SharedValue<number>;
  high: SharedValue<number>;
  width: number;
  height: number;
  middle: number;
};

function Wave({ color, lift, late, roll, high, width, height, middle }: WaveProps) {
  const shape = useAnimatedProps(() => {
    let d = `M0 ${height}`;
    for (let index = 0; index <= POINTS; index++) {
      const x = (width * index) / POINTS;
      const y = middle + lift + surface(x, roll.get() - late, high.get(), width);
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return { d: `${d}L${width} ${height}Z` };
  });
  return <AnimatedPath fill={color} animatedProps={shape} />;
}

const styles = StyleSheet.create({
  rider: { position: "absolute", left: 0, top: 0, width: BOARD, height: BOARD, padding: 8 },
  ball: { flex: 1, borderRadius: BOARD / 2, backgroundColor: colors.white },
});
