import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { DotMonth, dotsFor } from "./parts";
import { colors, fonts, tight } from "./theme";

const MARKS = [1, 10, 20, 31];

type Props = {
  days: number[];
  day: number;
  width: number;
  says: string;
  onDay: (day: number) => void;
};

/** The month in dots. Tap a day or slide along; the white bar follows and settles on a day. */
export function DayChart({ days, day, width, says, onDay }: Props) {
  const still = useReducedMotion();
  const cell = width / days.length;
  const rows = Math.max(...days.map(dotsFor)) + 1;
  const height = rows * cell;
  const at = useSharedValue(day - 1);
  const told = useSharedValue(day);

  useEffect(() => {
    at.set(still ? day - 1 : withSpring(day - 1, { stiffness: 320, damping: 26 }));
    told.set(day);
  }, [day, still, at, told]);

  const pick = (x: number) => {
    "worklet";
    const next = Math.min(days.length, Math.max(1, Math.floor(x / cell) + 1));
    if (next === told.get()) return;
    told.set(next);
    scheduleOnRN(onDay, next);
  };
  const pan = usePanGesture({
    // Sideways only, so the page still scrolls with a thumb on the chart.
    activeOffsetX: [-5, 5],
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      "worklet";
      pick(event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      pick(event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const bar = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * cell }] }));
  return (
    <GestureDetector gesture={gesture}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Day of the month"
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={day}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onDay(Math.min(days.length, Math.max(1, day + by)));
        }}
        style={{ width }}
      >
        <Animated.View
          style={[
            styles.bar,
            { left: -4, width: cell + 8, height: height + 8, borderRadius: cell / 2 + 4 },
            bar,
          ]}
        />
        <View pointerEvents="none">
          <DotMonth days={days} width={width} rows={rows} color={colors.navy} />
        </View>
        <View aria-hidden style={styles.marks}>
          {MARKS.map((mark) => (
            <Text
              key={mark}
              maxFontSizeMultiplier={1.1}
              style={[styles.mark, { left: (mark - 0.5) * cell - 20 }]}
            >
              {mark}
            </Text>
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", top: -3, backgroundColor: colors.white },
  marks: { height: 30, marginTop: 10 },
  mark: {
    ...tight,
    position: "absolute",
    width: 40,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.navy,
  },
});
