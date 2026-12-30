import { type ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

const SETTLE = { stiffness: 260, damping: 30 };
const DOT = 20;

type Props = {
  width: number;
  height: number;
  /** Highest value under the finger, and the value that sits at the right edge. */
  last: number;
  full: number;
  value: number;
  /** How far one swipe of a screen reader goes. */
  step: number;
  label: string;
  says: string;
  /** Height of the dot at each whole value. Without it the dot sits on top of the line. */
  dots?: number[];
  onChange: (value: number) => void;
  children: ReactNode;
};

/** Lays an apricot line over a chart. Drag it, or tap where you want it. */
export function Scrub(props: Props) {
  const { width, height, last, full, value, dots, onChange } = props;
  const still = useReducedMotion();
  const at = useSharedValue(value);
  const held = useSharedValue(false);

  // Someone chose a moment from the list below: the line travels there.
  useEffect(() => {
    if (held.get() || Math.round(at.get()) === value) return;
    at.set(still ? value : withSpring(value, SETTLE));
  }, [value, still, at, held]);

  useAnimatedReaction(
    () => (held.get() ? Math.round(at.get()) : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(onChange, now);
    },
  );

  const reach = (x: number) => {
    "worklet";
    return Math.min(last, Math.max(0, (x / width) * full));
  };
  const pan = usePanGesture({
    // Sideways only, so the page can still be scrolled with a thumb on the chart.
    activeOffsetX: [-5, 5],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      at.set(reach(event.x));
      held.set(true);
    },
    onUpdate: (event) => {
      "worklet";
      at.set(reach(event.x));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(onChange, Math.round(reach(event.x)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const line = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() / full) * width - 1 }],
  }));
  const dot = useAnimatedStyle(() => {
    const left = Math.min(last, Math.max(0, Math.floor(at.get())));
    const from = dots?.[left] ?? 0;
    const to = dots?.[Math.min(last, left + 1)] ?? from;
    return {
      transform: [
        { translateX: (at.get() / full) * width - DOT / 2 },
        { translateY: from + (to - from) * (at.get() - left) - DOT / 2 },
      ],
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={value}
        aria-valuetext={props.says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? props.step : -props.step;
          onChange(Math.min(last, Math.max(0, value + by)));
        }}
        style={{ width, height }}
      >
        {props.children}
        <Animated.View style={[styles.line, { height }, line]} />
        <Animated.View style={[styles.dot, dot]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  line: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 2,
    pointerEvents: "none",
    backgroundColor: colors.apricot,
  },
  dot: {
    position: "absolute",
    top: 0,
    left: 0,
    width: DOT,
    height: DOT,
    pointerEvents: "none",
    backgroundColor: colors.apricot,
    borderWidth: 4,
    borderColor: colors.night,
    borderRadius: DOT / 2,
  },
});
