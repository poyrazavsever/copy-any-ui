import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";
import { type Song, spoken } from "./use-song";

const KNOB = 18;

/** The song as one line. Drag it, or tap where you want to be. */
export function Seek({ song, seconds, title }: { song: Song; seconds: number; title: string }) {
  const { at, playing, seek, hold } = song;
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const part = useSharedValue(at / seconds);
  const held = useSharedValue(false);

  // Between two seconds the line glides; after a jump it goes straight there.
  useEffect(() => {
    if (held.get()) return;
    const near = Math.abs(part.get() - at / seconds) * seconds < 2;
    const next = playing && at + 1 < seconds ? at + 1 : at;
    if (still || !near) part.set(at / seconds);
    if (!still) part.set(withTiming(next / seconds, { duration: 1000, easing: Easing.linear }));
  }, [at, seconds, playing, still, part, held]);

  const move = (x: number) => {
    "worklet";
    const next = Math.min(1, Math.max(0, x / Math.max(1, width)));
    part.set(next);
    scheduleOnRN(seek, next * seconds);
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      held.set(true);
      scheduleOnRN(hold, true);
      move(event.x);
    },
    onUpdate: (event) => {
      "worklet";
      if (held.get()) move(event.x);
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      scheduleOnRN(hold, false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      move(event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const line = useAnimatedStyle(() => ({ width: part.get() * width }));
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: part.get() * width - KNOB / 2 }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={`Place in ${title}`}
        aria-valuemin={0}
        aria-valuemax={seconds}
        aria-valuenow={at}
        aria-valuetext={spoken(at, seconds)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          seek(at + (event.nativeEvent.actionName === "increment" ? 10 : -10))
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.touch}
      >
        <View style={styles.track}>
          <Animated.View style={[styles.played, line]} />
        </View>
        <Animated.View style={[styles.knob, knob]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  touch: { height: 44, justifyContent: "center" },
  track: { height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: colors.nightLine },
  played: { height: "100%", backgroundColor: colors.onNight },
  knob: {
    position: "absolute",
    left: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    pointerEvents: "none",
    backgroundColor: colors.onNight,
  },
});
