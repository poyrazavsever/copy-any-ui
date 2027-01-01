import { Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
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
import { colors } from "./theme";

const KNOB = 36;
const SPRING = { stiffness: 320, damping: 28 };

type Props = { name: string; left: number; total: number; onLeft: (left: number) => void };

/** How many are left: slide, tap the line, or use the buttons. */
export function Amount({ name, left, total, onLeft }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const run = Math.max(1, width - KNOB);
  const at = useSharedValue(left / total);

  useEffect(() => {
    at.set(still ? left / total : withSpring(left / total, SPRING));
  }, [left, total, still, at]);

  const pick = (x: number) => {
    const next = Math.round(Math.min(1, Math.max(0, (x - KNOB / 2) / run)) * total);
    if (next !== left) onLeft(next);
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(pick, event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(pick, event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const fill = useAnimatedStyle(() => ({ width: at.get() * run + KNOB / 2 }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * run }] }));
  const step = (by: number) => onLeft(Math.min(total, Math.max(0, left + by)));

  return (
    <View style={styles.row}>
      <Step label="One less" off={left === 0} onPress={() => step(-1)} />
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View
          role="slider"
          tabIndex={0}
          aria-label={`${name} left`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={left}
          accessibilityValue={{ min: 0, max: total, now: left, text: `${left} of ${total}` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            step(event.nativeEvent.actionName === "increment" ? 1 : -1)
          }
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={styles.slider}
        >
          <View style={styles.line} />
          <Animated.View style={[styles.line, styles.fill, fill]} />
          <Animated.View style={[styles.knob, knob]} />
        </View>
      </GestureDetector>
      <Step plus label="One more" off={left === total} onPress={() => step(1)} />
    </View>
  );
}

type StepProps = { label: string; plus?: boolean; off: boolean; onPress: () => void };

function Step({ label, plus, off, onPress }: StepProps) {
  const Icon = plus ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.4 }]}
    >
      <Icon size={24} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4, marginHorizontal: -12 },
  step: { width: 46, height: 48, alignItems: "center", justifyContent: "center" },
  slider: { flex: 1, height: 48, justifyContent: "center" },
  line: {
    position: "absolute",
    right: 0,
    left: 0,
    height: 10,
    backgroundColor: colors.glass,
    borderRadius: 5,
  },
  fill: { right: undefined, backgroundColor: colors.green },
  knob: {
    width: KNOB,
    height: KNOB,
    borderWidth: 4,
    borderColor: colors.green,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
});
