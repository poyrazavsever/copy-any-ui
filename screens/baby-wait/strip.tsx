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
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { FIRST, LAST } from "./sizes";
import { colors } from "./theme";

const WEEKS = Array.from({ length: LAST - FIRST + 1 }, (_, index) => FIRST + index);
const SETTLE = { stiffness: 300, damping: 28 };
const KNOB = 28;

type Props = { week: number; now: number; label: string; onWeek: (week: number) => void };

/** The weeks as a tape measure. Slide along it or tap a week. */
export function Strip({ week, now, label, onWeek }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const at = useSharedValue(week);
  const held = useSharedValue(false);
  const step = Math.max(width - KNOB, 0) / (LAST - FIRST);

  useEffect(() => {
    if (!held.get()) at.set(still ? week : withSpring(week, SETTLE));
  }, [week, still, at, held]);

  const find = (x: number) => {
    "worklet";
    return step ? Math.min(Math.max(FIRST + (x - KNOB / 2) / step, FIRST), LAST) : FIRST;
  };
  const pan = usePanGesture({
    activeOffsetX: [-5, 5],
    failOffsetY: [-20, 20],
    onActivate: () => {
      held.set(true);
    },
    onUpdate: (event) => {
      at.set(find(event.x));
      scheduleOnRN(onWeek, Math.round(find(event.x)));
    },
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      const to = Math.round(at.get());
      at.set(still ? to : withSpring(to, SETTLE));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      scheduleOnRN(onWeek, Math.round(find(event.x)));
    },
  });
  const slide = useCompetingGestures(pan, tap);
  const ride = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() - FIRST) * step }],
  }));

  return (
    <GestureDetector gesture={slide}>
      <View
        role="slider"
        aria-label="Week to look at"
        aria-valuemin={FIRST}
        aria-valuemax={LAST}
        aria-valuenow={week}
        aria-valuetext={label}
        accessibilityValue={{ text: label }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onWeek(Math.min(Math.max(week + by, FIRST), LAST));
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.strip}
      >
        {WEEKS.map((one) => (
          <View
            key={one}
            style={[
              styles.tick,
              one % 4 === 0 && styles.long,
              { left: KNOB / 2 - 1 + (one - FIRST) * step },
              one > now && styles.ahead,
            ]}
          />
        ))}
        {width > 0 && (
          <Animated.View style={[styles.knob, ride]}>
            <View style={styles.hair} />
          </Animated.View>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  strip: { height: 56, justifyContent: "center" },
  tick: { position: "absolute", width: 2, height: 12, backgroundColor: colors.plum },
  long: { height: 22 },
  ahead: { opacity: 0.35 },
  knob: {
    width: KNOB,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: KNOB / 2,
    backgroundColor: colors.plum,
  },
  hair: { width: 2, height: 18, backgroundColor: colors.peach },
});
