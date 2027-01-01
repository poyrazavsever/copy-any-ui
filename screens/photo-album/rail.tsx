import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { MONTHS } from "./data";
import { colors, fonts, tight } from "./theme";

export const RAIL = 58;
const PILL = 36;

type Props = {
  height: number;
  /** How far the page is scrolled, and where that has to be for each month. */
  y: SharedValue<number>;
  stops: SharedValue<number[]>;
  onMove: (y: number, glide: boolean) => void;
};

/** The months along the edge. Slide the dark one and the photos run along. `onMove` is a worklet. */
export function Rail({ height, y, stops, onMove }: Props) {
  const still = useReducedMotion();
  const [now, setNow] = useState(0);
  const held = useSharedValue(0);
  const last = MONTHS.length - 1;
  const spots = MONTHS.map((_, i) => PILL / 2 + (i / last) * (height - PILL));

  useAnimatedReaction(
    () => {
      const at = y.get();
      let near = 0;
      stops.get().forEach((stop, i) => {
        if (at >= stop - 60) near = i;
      });
      return near;
    },
    (next, before) => {
      if (next !== before) scheduleOnRN(setNow, next);
    },
  );

  const to = (at: number) => {
    "worklet";
    return interpolate(at, spots, stops.get(), "clamp");
  };
  const pan = usePanGesture({
    minDistance: 2,
    onActivate: () => {
      "worklet";
      held.set(still ? 1 : withSpring(1, { stiffness: 300, damping: 22 }));
    },
    onUpdate: (event) => {
      "worklet";
      onMove(to(event.y), false);
    },
    onFinalize: () => {
      "worklet";
      held.set(still ? 0 : withSpring(0, { stiffness: 300, damping: 24 }));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      onMove(to(event.y), true);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const pill = useAnimatedStyle(() => {
    const all = stops.get();
    const at = all.length === spots.length ? interpolate(y.get(), all, spots, "clamp") : PILL / 2;
    // Held, it grows out from under the finger so you can read it.
    return {
      transform: [
        { translateY: at - PILL / 2 },
        { translateX: held.get() * -46 },
        { scale: 1 + held.get() * 0.35 },
      ],
    };
  });
  const month = MONTHS[now];

  return (
    <GestureDetector gesture={gesture}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Month"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={now}
        aria-valuetext={`${month?.name} ${month?.year}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const next = now + (event.nativeEvent.actionName === "increment" ? 1 : -1);
          onMove(stops.get()[Math.min(last, Math.max(0, next))] ?? 0, true);
        }}
        style={[styles.rail, { height }]}
      >
        {MONTHS.map(({ short }, i) => (
          <Text
            key={short}
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { top: (spots[i] ?? 0) - 10 }, i === now && { opacity: 0 }]}
          >
            {short}
          </Text>
        ))}
        <Animated.View style={[styles.pill, pill]}>
          <Text maxFontSizeMultiplier={1.1} style={styles.now}>
            {month?.short}
          </Text>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  rail: { width: RAIL },
  name: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  pill: {
    position: "absolute",
    left: 5,
    top: 0,
    width: RAIL - 10,
    height: PILL,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.ink,
  },
  now: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.page },
});
