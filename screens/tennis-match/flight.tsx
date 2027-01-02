import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import type { Spot } from "./court";
import { TennisBall } from "./parts";
import { colors } from "./theme";

const SIZE = 22;
const LEG = 300;

type Props = {
  /** Where it waits for the next serve. */
  rest: Spot;
  /** Where it goes before that, one hit after the other. */
  path: Spot[];
  /** Points played. One more sends the ball off, one fewer takes it straight back. */
  count: number;
};

/** The ball: flies through the point you gave, then rolls to whoever serves next. */
export function Flight({ rest, path, count }: Props) {
  const still = useReducedMotion();
  const x = useSharedValue(rest.x);
  const y = useSharedValue(rest.y);
  const high = useSharedValue(0);
  const before = useRef(count);
  const way = useRef(path);
  useEffect(() => {
    way.current = path;
  });

  useEffect(() => {
    const hits = count > before.current && !still ? way.current : [];
    before.current = count;
    if (still) {
      x.set(rest.x);
      y.set(rest.y);
      return;
    }
    // A new point starts from wherever the ball is now, so quick taps never make it jump.
    const fly = { duration: LEG, easing: Easing.linear };
    const roll = { duration: 420, easing: Easing.inOut(Easing.cubic) };
    x.set(withSequence(...hits.map((hit) => withTiming(hit.x, fly)), withTiming(rest.x, roll)));
    y.set(withSequence(...hits.map((hit) => withTiming(hit.y, fly)), withTiming(rest.y, roll)));
    high.set(
      withSequence(
        ...hits.flatMap(() => [
          withTiming(1, { duration: LEG / 2, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: LEG / 2, easing: Easing.in(Easing.quad) }),
        ]),
        withTiming(0, { duration: 100 }),
      ),
    );
  }, [count, rest.x, rest.y, still, x, y, high]);

  const ball = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() - SIZE / 2 },
      { translateY: y.get() - SIZE / 2 - high.get() * 14 },
      { scale: 1 + high.get() * 0.5 },
      { rotate: `${(x.get() + y.get()) * 2}deg` },
    ],
  }));
  // The shadow stays on the ground and drifts away as the ball climbs.
  const shadow = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() - SIZE / 2 + 3 + high.get() * 12 },
      { translateY: y.get() - SIZE / 2 + 4 + high.get() * 12 },
    ],
  }));
  return (
    <View aria-hidden style={styles.air}>
      <Animated.View style={[styles.shadow, shadow]} />
      <Animated.View style={[styles.ball, ball]}>
        <TennisBall size={SIZE} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  air: { ...StyleSheet.absoluteFill, pointerEvents: "none" },
  ball: { position: "absolute", left: 0, top: 0 },
  shadow: {
    position: "absolute",
    left: 0,
    top: 0,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.deep,
    opacity: 0.35,
  },
});
