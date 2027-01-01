import * as Haptics from "expo-haptics";
import { Platform, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { clock, STEP } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  label: string;
  /** Where the end is now, in minutes. Follows the finger, then springs to the nearest five. */
  at: SharedValue<number>;
  minute: number;
  low: number;
  high: number;
  from: number;
  scale: number;
  onMinute: (minute: number) => void;
};

/** One end of a length: a bar to pull along the tape, with its time. */
export function End({ label, at, minute, low, high, from, scale, onMinute }: Props) {
  const still = useReducedMotion();
  const begin = useSharedValue(0);
  const last = useSharedValue(minute);
  const tell = (next: number) => {
    onMinute(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      "worklet";
      begin.set(at.get());
      last.set(minute);
    },
    onUpdate: (event) => {
      "worklet";
      const next = Math.min(high, Math.max(low, begin.get() + event.translationY / scale));
      at.set(next);
      const snapped = Math.round(next / STEP) * STEP;
      if (snapped === last.get()) return;
      last.set(snapped);
      scheduleOnRN(tell, snapped);
    },
    onDeactivate: () => {
      "worklet";
      const to = last.get();
      at.set(still ? to : withSpring(to, { stiffness: 320, damping: 24 }));
    },
  });
  const place = useAnimatedStyle(() => ({
    transform: [{ translateY: (at.get() - from) * scale - 24 }],
  }));
  const step = (by: number) => {
    const next = Math.min(high, Math.max(low, minute + by));
    at.set(next);
    onMinute(next);
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        role="slider"
        aria-label={label}
        aria-valuemin={low}
        aria-valuemax={high}
        aria-valuenow={minute}
        aria-valuetext={clock(minute)}
        accessibilityActions={[
          { name: "increment", label: "Five minutes later" },
          { name: "decrement", label: "Five minutes earlier" },
        ]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === "increment" ? STEP : -STEP)
        }
        style={[styles.end, place]}
      >
        <View style={styles.bar} />
        <View style={styles.flag}>
          <Text maxFontSizeMultiplier={1} style={styles.time}>
            {clock(minute)}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  end: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 22,
    height: 4,
    backgroundColor: colors.vermilion,
  },
  flag: {
    height: 38,
    minWidth: 78,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    backgroundColor: colors.vermilion,
  },
  time: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.ink },
});
