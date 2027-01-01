import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { clock, DAY, FIRST, STEP } from "./data";
import { colors, fonts, tight } from "./theme";

const LAST = DAY.to - STEP;
const COUNT = (LAST - FIRST) / STEP;
const THUMB = 60;
const MARKS = [FIRST, 12 * 60, 14 * 60, 16 * 60, LAST];

type Props = { minute: number; onMinute: (minute: number) => void };

/** The rest of the day under one thumb, in half hours. */
export function Slide({ minute, onMinute }: Props) {
  const still = useReducedMotion();
  const [room, setRoom] = useState(0);
  const step = useSharedValue((minute - FIRST) / STEP);
  const last = useSharedValue((minute - FIRST) / STEP);

  const tell = (next: number) => {
    onMinute(FIRST + next * STEP);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  const follow = (x: number) => {
    "worklet";
    const next = Math.min(COUNT, Math.max(0, ((x - THUMB / 2) / room) * COUNT));
    step.set(next);
    if (Math.round(next) === last.get()) return;
    last.set(Math.round(next));
    scheduleOnRN(tell, Math.round(next));
  };
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: (event) => {
      "worklet";
      follow(event.x);
    },
    onUpdate: (event) => {
      "worklet";
      follow(event.x);
    },
    onDeactivate: () => {
      "worklet";
      step.set(still ? last.get() : withSpring(last.get(), { stiffness: 300, damping: 24 }));
    },
  });
  const nudge = (by: number) => {
    const next = Math.min(COUNT, Math.max(0, (minute - FIRST) / STEP + by));
    last.set(next);
    step.set(still ? next : withSpring(next, { stiffness: 300, damping: 24 }));
    onMinute(FIRST + next * STEP);
  };
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: (step.get() / COUNT) * room }],
  }));

  return (
    <View>
      <GestureDetector gesture={pan}>
        <View
          role="slider"
          aria-label="Time"
          aria-valuemin={FIRST}
          aria-valuemax={LAST}
          aria-valuenow={minute}
          aria-valuetext={clock(minute)}
          accessibilityActions={[
            { name: "increment", label: "Half an hour later" },
            { name: "decrement", label: "Half an hour earlier" },
          ]}
          onAccessibilityAction={(event) =>
            nudge(event.nativeEvent.actionName === "increment" ? 1 : -1)
          }
          onLayout={(event) => setRoom(event.nativeEvent.layout.width - THUMB)}
          style={styles.track}
        >
          <Animated.View style={[styles.thumb, thumb]}>
            <View style={styles.grip} />
            <View style={styles.grip} />
          </Animated.View>
        </View>
      </GestureDetector>
      <View aria-hidden style={styles.marks}>
        {MARKS.map((mark) => (
          <Text
            key={mark}
            maxFontSizeMultiplier={1}
            style={[styles.mark, { left: THUMB / 2 - 30 + ((mark - FIRST) / STEP / COUNT) * room }]}
          >
            {mark === FIRST ? "Now" : clock(mark)}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: THUMB, backgroundColor: colors.white, borderRadius: 18 },
  thumb: {
    width: THUMB,
    height: THUMB,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: colors.forest,
    borderRadius: 18,
  },
  grip: { width: 3, height: 20, backgroundColor: colors.onForest, borderRadius: 2 },
  marks: { height: 26 },
  mark: {
    ...tight,
    position: "absolute",
    top: 7,
    width: 60,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
  },
});
