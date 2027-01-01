import { type ReactNode, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { clock, type Time } from "./data";
import { colors, fonts, tight } from "./theme";

const SETTLE = { stiffness: 300, damping: 26 };

type Props = {
  time: Time;
  on: boolean;
  picked: boolean;
  /** Middle of the mark on the line, in pixels. */
  top: number;
  perMinute: number;
  step: number;
  least: number;
  most: number;
  onPick: () => void;
  onMove: (minutes: number) => void;
  /** What you can do with the picked mark. */
  children: ReactNode;
};

/** One reminder: a drop you hold and slide along the day, with its time beside it. */
export function Mark(props: Props) {
  const { time, on, picked, top, perMinute, step, least, most, onPick, onMove, children } = props;
  const still = useReducedMotion();
  const y = useSharedValue(top);
  const held = useSharedValue(false);
  const from = useSharedValue(0);

  useEffect(() => {
    if (!held.get()) y.set(still ? top : withSpring(top, SETTLE));
  }, [top, still, y, held]);

  const zero = top - time.minutes * perMinute;
  const slide = usePanGesture({
    onBegin: () => {
      scheduleOnRN(onPick);
    },
    onActivate: () => {
      held.set(true);
      from.set(y.get());
    },
    onUpdate: (event) => {
      const to = from.get() + event.translationY;
      const next = Math.min(Math.max(to, zero + least * perMinute), zero + most * perMinute);
      y.set(next);
      scheduleOnRN(onMove, Math.round((next - zero) / perMinute / step) * step);
    },
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      const near = Math.round((y.get() - zero) / perMinute / step) * step;
      y.set(still ? zero + near * perMinute : withSpring(zero + near * perMinute, SETTLE));
    },
  });

  const move = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() - 24 }] }));
  const color = on ? colors.sea : "#5E7B7C";

  return (
    <Animated.View style={[styles.row, move]}>
      <GestureDetector gesture={slide}>
        <View
          role="slider"
          aria-label="Reminder"
          aria-valuemin={least}
          aria-valuemax={most}
          aria-valuenow={time.minutes}
          aria-valuetext={clock(time.minutes)}
          accessibilityValue={{ text: clock(time.minutes) }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            onMove(time.minutes + (event.nativeEvent.actionName === "increment" ? step : -step))
          }
          style={styles.drop}
        >
          <Svg width={34} height={42} viewBox="0 0 34 42" aria-hidden>
            <Path
              d="M17 2C17 2 31 16 31 26A14 14 0 0 1 3 26C3 16 17 2 17 2Z"
              fill={color}
              stroke={colors.chalk}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      </GestureDetector>
      <Pressable
        role="button"
        aria-label={`Pick ${clock(time.minutes)}`}
        aria-pressed={picked}
        onPress={onPick}
        style={styles.time}
      >
        <Text
          maxFontSizeMultiplier={1.15}
          style={[styles.clock, { color }, picked && styles.clockOn]}
        >
          {clock(time.minutes)}
        </Text>
      </Pressable>
      {picked && children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    top: 0,
    left: 62,
    right: 16,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
  },
  drop: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  time: { flex: 1, minHeight: 46, justifyContent: "center", paddingLeft: 14 },
  clock: { ...tight, fontFamily: fonts.number, fontSize: 27, lineHeight: 42 },
  clockOn: { fontFamily: fonts.bold, fontSize: 36 },
});
