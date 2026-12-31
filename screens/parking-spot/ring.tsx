import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { LONGEST, leftWords, STEP } from "./data";
import { colors, fonts, tight } from "./theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const FULL = Math.PI * 2;
const BAND = 30;

type Props = {
  size: number;
  /** Seconds. */
  left: number;
  /** Adds or takes away quarters of an hour; the page keeps them in bounds. */
  onStep: (steps: number) => void;
};

/** The time left as a ring of four hours. Pull its end to stay longer or leave sooner. */
export function Ring({ size, left, onStep }: Props) {
  const still = useReducedMotion();
  const centre = size / 2;
  const radius = centre - BAND / 2 - 7;
  const around = FULL * radius;
  const target = left / 60 / LONGEST;
  const part = useSharedValue(target);
  const held = useSharedValue(false);
  const angle = useSharedValue(0);
  const pulled = useSharedValue(0);
  const given = useSharedValue(0);

  useEffect(() => {
    if (held.get()) return;
    part.set(
      still ? target : withTiming(target, { duration: 260, easing: Easing.out(Easing.quad) }),
    );
  }, [target, still, held, part]);

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      const x = event.x - centre;
      const y = event.y - centre;
      const end = part.get() * FULL;
      // Only near the end of the ring, so that the page still scrolls elsewhere.
      const far = Math.hypot(x - Math.sin(end) * radius, y + Math.cos(end) * radius);
      held.set(far < 44);
      angle.set(Math.atan2(x, -y));
      pulled.set(0);
      given.set(0);
    },
    onUpdate: (event) => {
      "worklet";
      if (!held.get()) return;
      const now = Math.atan2(event.x - centre, centre - event.y);
      const turn = ((((now - angle.get() + Math.PI) % FULL) + FULL) % FULL) - Math.PI;
      angle.set(now);
      pulled.set(pulled.get() + turn);
      part.set(Math.min(1, Math.max(0, part.get() + turn / FULL)));
      const steps = Math.round(((pulled.get() / FULL) * LONGEST) / STEP);
      if (steps === given.get()) return;
      scheduleOnRN(onStep, steps - given.get());
      given.set(steps);
    },
    onFinalize: () => {
      "worklet";
      if (!held.get()) return;
      held.set(false);
      scheduleOnRN(onStep, 0);
    },
  });

  const arc = useAnimatedProps(() => ({ strokeDashoffset: around * (1 - part.get()) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ rotate: `${part.get() * 360}deg` }] }));
  const circle = { cx: centre, cy: centre, r: radius, strokeWidth: BAND, fill: "none" };
  const { number, word } = leftWords(left);
  // Five signs need smaller ones to stay clear of the ring.
  const big = size * (number.length > 4 ? 0.27 : 0.36);

  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Time left"
        aria-valuemin={0}
        aria-valuemax={LONGEST}
        aria-valuenow={Math.ceil(left / 60)}
        aria-valuetext={`${number} ${word}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={{ width: size, height: size }}
      >
        <View style={styles.quarter}>
          <Svg width={size} height={size}>
            <Circle {...circle} stroke={colors.yellowDeep} />
            <AnimatedCircle
              {...circle}
              stroke={colors.ink}
              strokeDasharray={[around, around]}
              animatedProps={arc}
            />
          </Svg>
        </View>
        <Animated.View pointerEvents="none" style={[styles.turn, knob]}>
          <View style={[styles.knob, { left: centre - 22 }]} />
        </Animated.View>
        <View pointerEvents="none" style={styles.middle}>
          <Text
            allowFontScaling={false}
            style={[styles.number, { fontSize: big, lineHeight: big * 1.06 }]}
          >
            {number}
          </Text>
          <Text allowFontScaling={false} style={styles.word}>
            {left === 0 ? "time is up" : word}
          </Text>
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  // A circle starts at three o'clock; a quarter turn back puts the start on top.
  quarter: { ...StyleSheet.absoluteFill, transform: [{ rotate: "-90deg" }] },
  turn: { ...StyleSheet.absoluteFill },
  knob: {
    position: "absolute",
    top: 0,
    width: 44,
    height: 44,
    backgroundColor: colors.white,
    borderWidth: 5,
    borderColor: colors.ink,
    borderRadius: 22,
  },
  middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  number: {
    ...tight,
    fontFamily: fonts.road,
    letterSpacing: -1,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.ink },
});
