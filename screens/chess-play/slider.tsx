import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { paper } from "./theme";

const KNOB = 28;

type Props = { at: number; count: number; text: string; onStep: (at: number) => void };

/** Runs through the game, one stop for each move. */
export function Slider({ at, count, text, onStep }: Props) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(0);
  const way = Math.max(wide - KNOB, 1);
  const part = count ? at / count : 0;
  const shown = useSharedValue(part);

  useEffect(() => {
    shown.set(still ? part : withTiming(part, { duration: 120 }));
  }, [part, still, shown]);

  const step = (to: number) => {
    const next = Math.min(Math.max(to, 0), count);
    if (next !== at) onStep(next);
  };
  const pick = (x: number) => step(Math.round(((x - KNOB / 2) / way) * count));
  const drag = usePanGesture({
    minDistance: 3,
    runOnJS: true,
    onUpdate: (event) => pick(event.x),
  });
  const tap = useTapGesture({ runOnJS: true, onActivate: (event) => pick(event.x) });
  const slide = useCompetingGestures(drag, tap);

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: shown.get() * way }] }));
  const done = useAnimatedStyle(() => ({ width: shown.get() * way + KNOB / 2 }));

  return (
    <GestureDetector gesture={slide}>
      <View
        role="slider"
        aria-label="Move"
        aria-valuemin={0}
        aria-valuemax={count}
        aria-valuenow={at}
        aria-valuetext={text}
        accessibilityValue={{ min: 0, max: count, now: at, text }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          step(at + (event.nativeEvent.actionName === "increment" ? 1 : -1))
        }
        onLayout={(event) => setWide(event.nativeEvent.layout.width)}
        style={styles.slider}
      >
        <View style={styles.line} />
        <Animated.View style={[styles.done, done]} />
        {wide > 0 && <Animated.View style={[styles.knob, knob]} />}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slider: { flex: 1, height: 52, justifyContent: "center" },
  line: { height: 4, borderRadius: 2, backgroundColor: "#D9D2C2" },
  done: { position: "absolute", height: 4, borderRadius: 2, backgroundColor: paper.ink },
  knob: {
    position: "absolute",
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: paper.ink,
  },
});
