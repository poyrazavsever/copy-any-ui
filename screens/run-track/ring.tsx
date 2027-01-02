import { type ReactNode, useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const THICK = 15;
const R = 99 - THICK / 2;

/** The band between two turns, in two halves because one arc can not close a circle. */
function band(from: number, to: number) {
  "worklet";
  const start = Math.max(from, to - 0.9999);
  const at = (turn: number) => {
    "worklet";
    const angle = (turn - 0.25) * Math.PI * 2;
    return `${100 + R * Math.cos(angle)} ${100 + R * Math.sin(angle)}`;
  };
  const arc = `A${R} ${R} 0 0 1`;
  return `M${at(start)}${arc} ${at((start + to) / 2)}${arc} ${at(to)}`;
}

/**
 * One turn is one kilometre. When it closes, the tail lets go of the top and
 * chases the head round, so the next kilometre starts on an empty ring.
 */
export function Ring({ km, size, children }: { km: number; size: number; children: ReactNode }) {
  const still = useReducedMotion();
  const head = useSharedValue(km);
  const tail = useSharedValue(Math.floor(km));
  const whole = Math.floor(km);
  const before = useRef(whole);

  useEffect(() => {
    head.set(still ? km : withTiming(km, { duration: 160, easing: Easing.linear }));
  }, [km, still, head]);

  useEffect(() => {
    if (before.current === whole) return;
    before.current = whole;
    tail.set(
      still ? whole : withTiming(whole, { duration: 1100, easing: Easing.inOut(Easing.cubic) }),
    );
  }, [whole, still, tail]);

  const line = useAnimatedProps(() => {
    const to = head.get();
    const from = Math.min(tail.get(), to);
    return { d: band(from, to), opacity: to - from > 0.002 ? 1 : 0 };
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg aria-hidden width={size} height={size} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={R} fill="none" stroke={colors.deep} strokeWidth={THICK} />
        <AnimatedPath
          animatedProps={line}
          d={band(whole, km)}
          fill="none"
          stroke={colors.white}
          strokeWidth={THICK}
        />
      </Svg>
      <View style={styles.inside}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  inside: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});
