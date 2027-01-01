import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const SPRING = { stiffness: 190, damping: 27 };
/** How far a flick carries on, in seconds of its speed. */
const CARRY = 0.16;
/** Numbers kept ready on each side, so a quick flick never shows a gap. */
const AROUND = 6;

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  size: number;
  /** The height of one number; two and a half of them show. */
  row: number;
  onChange: (value: number) => void;
};

/** A wheel of numbers. It runs on a little when you flick it and always stops on one. */
export function Wheel({ label, value, min, max, size, row, onChange }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(value);
  const from = useSharedValue(value);
  const held = useSharedValue(false);
  const told = useRef(value);

  const tell = (next: number) => {
    told.current = next;
    onChange(next);
  };
  useAnimatedReaction(
    () => Math.min(Math.max(Math.round(at.get()), min), max),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(tell, now);
    },
  );
  // A number that came from outside, such as the keyboard or a screen reader.
  useEffect(() => {
    if (told.current === value) return;
    told.current = value;
    at.set(value);
  }, [value, at]);

  const settle = (to: number) => {
    "worklet";
    const stop = Math.min(Math.max(Math.round(to), min), max);
    at.set(still ? stop : withSpring(stop, SPRING));
  };
  const turn = usePanGesture({
    activeOffsetY: [-5, 5],
    onActivate: () => {
      held.set(true);
      from.set(at.get());
    },
    onUpdate: (event) => {
      at.set(Math.min(Math.max(from.get() - event.translationY / row, min - 0.4), max + 0.4));
    },
    onDeactivate: (event) => {
      held.set(false);
      settle(at.get() - (still ? 0 : event.velocityY * CARRY) / row);
    },
    // Interrupted by a call or a notification: it still has to stop on a number.
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      settle(at.get());
    },
  });

  const near: number[] = [];
  for (let one = value - AROUND; one <= value + AROUND; one++)
    if (one >= min && one <= max) near.push(one);

  return (
    <GestureDetector gesture={turn}>
      <View
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        accessibilityValue={{ min, max, now: value }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const next = value + (event.nativeEvent.actionName === "increment" ? 1 : -1);
          if (next >= min && next <= max) onChange(next);
        }}
        style={[styles.wheel, { height: row * 2.5 }]}
      >
        {near.map((one) => (
          <Figure key={one} one={one} at={at} row={row} size={size} />
        ))}
      </View>
    </GestureDetector>
  );
}

type NumberProps = { one: number; at: SharedValue<number>; row: number; size: number };

function Figure({ one, at, row, size }: NumberProps) {
  const move = useAnimatedStyle(() => {
    const away = one - at.get();
    const far = Math.min(Math.abs(away), 2);
    return {
      opacity: far < 1 ? 1 - far * 0.42 : Math.max(0.58 * (1.8 - far) * 1.25, 0),
      transform: [{ translateY: away * row * (1 - far * 0.04) }, { scale: 1 - far * 0.45 }],
    };
  });
  return (
    <Animated.Text
      aria-hidden
      allowFontScaling={false}
      style={[styles.number, { top: row * 0.75, fontSize: size, lineHeight: row }, move]}
    >
      {one}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  wheel: { overflow: "hidden" },
  number: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: fonts.number,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
