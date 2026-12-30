import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

const STEP = 5;
const KNOB = 5;

type Props = {
  label: string;
  says: string;
  value: number;
  width: number;
  onChange: (value: number) => void;
};

/** A thick bar from 0 to 100. Drag it, or tap where you want it. */
export function Slider({ label, says, value, width, onChange }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(value);
  const held = useSharedValue(false);
  const from = useSharedValue(0);
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    if (holding) return;
    at.set(still ? value : withTiming(value, { duration: 220 }));
  }, [value, holding, still, at]);

  const tell = (next: number) => {
    onChange(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => (held.get() ? Math.round(at.get() / STEP) * STEP : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(tell, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetX: [-3, 3],
    onActivate: () => {
      "worklet";
      from.set(at.get());
      held.set(true);
      scheduleOnRN(setHolding, true);
    },
    onUpdate: (event) => {
      "worklet";
      at.set(Math.min(100, Math.max(0, from.get() + (event.translationX / width) * 100)));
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
      const next = Math.round(((event.x / width) * 100) / STEP) * STEP;
      scheduleOnRN(onChange, Math.min(100, Math.max(0, next)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const fill = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() / 100 - 1) * width }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 10 : -10;
          onChange(Math.min(100, Math.max(0, value + by)));
        }}
        style={[styles.track, { width }]}
      >
        <Animated.View style={[styles.fill, { width }, fill]}>
          <View style={styles.knob} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  track: { height: 52, overflow: "hidden", backgroundColor: colors.track, borderRadius: 18 },
  fill: {
    height: 52,
    alignItems: "flex-end",
    justifyContent: "center",
    backgroundColor: colors.red,
    borderRadius: 18,
  },
  knob: {
    width: KNOB,
    height: 22,
    marginRight: 10,
    backgroundColor: colors.onRed,
    borderRadius: KNOB / 2,
  },
});
