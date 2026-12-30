import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Exercise, REST_SECONDS } from "./data";
import { BlockButton } from "./parts";
import type { Load } from "./set";
import { colors, fonts, tight } from "./theme";

type Props = { exercise: Exercise; done: number; load: Load; onOver: () => void };

/** Orange fills the phone and sinks to the floor while you rest. */
export function Rest({ exercise, done, load, onOver }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const [box, setBox] = useState(0);
  const [left, setLeft] = useState(REST_SECONDS);
  const [full, setFull] = useState(REST_SECONDS);
  const end = useRef(0);
  const level = useSharedValue(1);

  useEffect(() => {
    // Counts to a moment, not in steps, so a phone that slept wakes up with the right time.
    end.current = Date.now() + REST_SECONDS * 1000;
    const tick = setInterval(() => {
      setLeft(Math.max(0, Math.ceil((end.current - Date.now()) / 1000)));
    }, 250);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (left === 0) onOver();
  }, [left, onOver]);

  useEffect(() => {
    // Sinks towards where the next second will be, so it never stands still.
    const next = Math.max(0, left - 1) / full;
    level.set(still ? left / full : withTiming(next, { duration: 1000, easing: Easing.linear }));
    return () => cancelAnimation(level);
  }, [left, full, still, level]);

  const add = () => {
    end.current += 15_000;
    setLeft(left + 15);
    setFull(Math.max(full, left + 15));
  };
  const orange = useAnimatedStyle(() => ({ height: level.get() * box }));

  const face = { exercise, done, load, left, height: box };
  return (
    <View style={styles.page} onLayout={(event) => setBox(event.nativeEvent.layout.height)}>
      <Face {...face} color={colors.onDark} />
      {/* The same words again in black, cut off where the orange ends. */}
      <Animated.View aria-hidden style={[styles.orange, box === 0 ? styles.whole : orange]}>
        <Face {...face} color={colors.ink} />
      </Animated.View>
      <View style={[styles.buttons, { bottom: Math.max(insets.bottom, 20) }]}>
        <View style={styles.button}>
          <BlockButton label="+15 sec" says="Add 15 seconds" color={colors.paper} onPress={add} />
        </View>
        <View style={styles.button}>
          <BlockButton label="Skip rest" color={colors.paper} onPress={onOver} />
        </View>
      </View>
    </View>
  );
}

type FaceProps = {
  exercise: Exercise;
  done: number;
  load: Load;
  left: number;
  height: number;
  color: string;
};

function Face({ exercise, done, load, left, height, color }: FaceProps) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const size = Math.min(window.width * 0.5, window.height * 0.36, 230);
  const ink = { color };
  return (
    <View style={[styles.face, { height: height || window.height, paddingTop: insets.top + 20 }]}>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={[styles.title, ink]}>
        Rest
      </Text>
      <Text
        role="timer"
        maxFontSizeMultiplier={1}
        style={[styles.clock, ink, { fontSize: size, lineHeight: size }]}
      >
        {clock(left)}
      </Text>
      <View style={{ paddingBottom: Math.max(insets.bottom, 20) + 64 + 28 }}>
        <Text maxFontSizeMultiplier={1.15} style={[styles.next, ink]}>
          {exercise.name}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={[styles.text, ink]}>
          Set {done + 1} of {exercise.sets}, {load.weight} {exercise.unit}, {load.reps} reps
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.dark },
  orange: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
    pointerEvents: "none",
    backgroundColor: colors.orange,
  },
  whole: { top: 0 },
  face: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: { ...tight, fontFamily: fonts.display, fontSize: 48, lineHeight: 52 },
  clock: {
    ...tight,
    marginLeft: -4,
    fontFamily: fonts.display,
    fontVariant: ["tabular-nums"],
    letterSpacing: -4,
  },
  next: { ...tight, fontFamily: fonts.display, fontSize: 32, lineHeight: 36 },
  text: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  buttons: { position: "absolute", left: 20, right: 20, flexDirection: "row", gap: 4 },
  button: { flex: 1 },
});
