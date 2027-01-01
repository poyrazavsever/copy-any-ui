import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { clock, DAY } from "./data";
import { colors, fonts, tight } from "./theme";

const EDGE = 24;
const HANDLE = 72;
const STEP = 10;

type Props = {
  width: number;
  /** First minute of the day. */
  from: number;
  at: number;
  minute: SharedValue<number>;
  says: string;
  onAt: (minute: number) => void;
  children: ReactNode;
};

/** The hours of today. Drag anywhere on the beach or the line, or tap the line. */
export function Hours({ width, from, at, minute, says, onAt, children }: Props) {
  const still = useReducedMotion();
  const held = useSharedValue(false);
  const began = useSharedValue(0);
  const [holding, setHolding] = useState(false);
  const line = width - EDGE * 2 - HANDLE;
  const end = from + DAY;

  // Tapped or sent back to now: the sea goes there by itself. Under a finger it is there already.
  useEffect(() => {
    if (holding || Math.abs(minute.get() - at) < STEP) return;
    minute.set(still ? at : withTiming(at, { duration: 900 }));
  }, [at, holding, still, minute]);

  useAnimatedReaction(
    () => (held.get() ? Math.round(minute.get() / STEP) * STEP : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(onAt, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetX: [-5, 5],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      began.set(minute.get());
      minute.set(minute.get());
      held.set(true);
      scheduleOnRN(setHolding, true);
    },
    onUpdate: (event) => {
      "worklet";
      const next = began.get() + (event.translationX / line) * DAY;
      minute.set(Math.min(end, Math.max(from, next)));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      scheduleOnRN(setHolding, false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      const next = from + Math.round((((event.x - EDGE - HANDLE / 2) / line) * DAY) / STEP) * STEP;
      scheduleOnRN(onAt, Math.min(end, Math.max(from, next)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const handle = useAnimatedStyle(() => ({
    transform: [
      { translateX: ((minute.get() - from) / DAY) * line },
      { scale: withSpring(held.get() ? 1.15 : 1) },
    ],
  }));

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View>
        {children}
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label="Hour of today"
          aria-valuemin={0}
          aria-valuemax={DAY}
          aria-valuenow={Math.round(at - from)}
          aria-valuetext={`${clock(at)}. ${says}`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const by = event.nativeEvent.actionName === "increment" ? 30 : -30;
            onAt(Math.min(end, Math.max(from, at + by)));
          }}
          style={styles.slider}
        >
          <View style={styles.track} />
          <Animated.View style={[styles.handle, handle]}>
            <Text maxFontSizeMultiplier={1} style={styles.time}>
              {clock(at)}
            </Text>
          </Animated.View>
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slider: {
    height: 56,
    justifyContent: "center",
    paddingHorizontal: EDGE,
    backgroundColor: colors.sand,
  },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.ink },
  handle: {
    position: "absolute",
    left: EDGE,
    width: HANDLE,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
    borderRadius: 20,
  },
  time: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.foam,
  },
});
