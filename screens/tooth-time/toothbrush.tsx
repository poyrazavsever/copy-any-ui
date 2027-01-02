import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { FULL, JAWS, quarterAt, VIEW } from "./jaw";
import { colors } from "./theme";

const WIDE = 300;
const HIGH = 120;

type ToothbrushProps = {
  count: 32 | 20;
  seconds: number;
  time: SharedValue<number>;
  running: boolean;
  scale: number;
};

/** Follows the teeth around on the outside, and turns over at the front where the hand would. */
export function Toothbrush({ count, seconds, time, running, scale }: ToothbrushProps) {
  const still = useReducedMotion();
  const { teeth } = JAWS[count];
  // The handle always points to the front of the mouth.
  const side = quarterAt(seconds) % 2 === 0 ? 1 : -1;
  const done = seconds >= FULL;
  const turn = useSharedValue(side);
  const rub = useSharedValue(0);
  const here = useSharedValue(done ? 0 : 1);

  const middles = teeth.map((_, at) => at + 0.5);
  const xs = teeth.map((tooth) => tooth.x * scale);
  const ys = teeth.map((tooth) => tooth.y * scale);
  const angles = teeth.map((tooth) => tooth.angle);

  useEffect(() => {
    turn.set(
      still ? side : withTiming(side, { duration: 420, easing: Easing.inOut(Easing.cubic) }),
    );
  }, [side, still, turn]);

  useEffect(() => {
    here.set(still ? Number(!done) : withTiming(done ? 0 : 1, { duration: 320 }));
  }, [done, still, here]);

  useEffect(() => {
    if (!running || still) return;
    const stroke = { duration: 130, easing: Easing.inOut(Easing.sin) };
    rub.set(withRepeat(withSequence(withTiming(5, stroke), withTiming(-5, stroke)), -1, true));
    return () => {
      cancelAnimation(rub);
      rub.set(withTiming(0, { duration: 160 }));
    };
  }, [running, still, rub]);

  const place = useAnimatedStyle(() => {
    const exact = (time.get() * count) / FULL;
    // Without motion the brush simply lies at the tooth that is next.
    const at = Math.min(Math.max(still ? Math.floor(exact) + 0.5 : exact, 0.5), count - 0.5);
    return {
      opacity: here.get(),
      transform: [
        { translateX: interpolate(at, middles, xs) },
        { translateY: interpolate(at, middles, ys) },
        { rotate: `${interpolate(at, middles, angles)}deg` },
        { translateX: rub.get() * scale },
        { translateY: (here.get() - 1) * 30 },
        { scaleX: turn.get() },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.brush,
        {
          left: ((VIEW.width - WIDE) / 2) * scale,
          top: ((VIEW.height - HIGH) / 2) * scale,
        },
        place,
      ]}
    >
      <Svg width={WIDE * scale} height={HIGH * scale} viewBox="-150 -60 300 120">
        <Rect x={-25} y={-35} width={50} height={23} rx={4} fill={colors.white} />
        <Path
          d="M-12.5 -32V-15M0 -32V-15M12.5 -32V-15"
          stroke={colors.line}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Path
          d="M-24 -45H30C42 -45 46 -47 58 -47H110A8 8 0 0 1 110 -31H58C46 -31 42 -34 30 -34H-24A5.5 5.5 0 0 1 -24 -45Z"
          fill={colors.ink}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ brush: { position: "absolute" } });
