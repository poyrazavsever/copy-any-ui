import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

const KNOB = 36;

type Props = {
  label: string;
  value: number;
  least: number;
  most: number;
  color: string;
  onChange: (value: number) => void;
};

/** Whole euros from least to most, by dragging, tapping or with a screen reader. */
export function Slider({ label, value, least, most, color, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const room = Math.max(1, width - KNOB);
  const place = most > least ? ((value - least) / (most - least)) * room : 0;
  const clamp = (to: number) => Math.min(most, Math.max(least, Math.round(to)));

  const set = (x: number) => {
    const next = clamp(least + ((x - KNOB / 2) / room) * (most - least));
    if (next !== value) onChange(next);
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(set, event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(set, event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={least}
        aria-valuemax={most}
        aria-valuenow={value}
        accessibilityValue={{ min: least, max: most, now: value }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onChange(clamp(value + (event.nativeEvent.actionName === "increment" ? 1 : -1)))
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.slider}
      >
        <View style={styles.track}>
          <View style={[styles.done, { width: place + KNOB / 2, backgroundColor: color }]} />
        </View>
        <View style={[styles.knob, { left: place, borderColor: color }]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slider: { height: 48, justifyContent: "center" },
  track: { height: 12, overflow: "hidden", backgroundColor: colors.sand, borderRadius: 6 },
  done: { height: 12 },
  knob: {
    position: "absolute",
    width: KNOB,
    height: KNOB,
    backgroundColor: "#FFFFFF",
    borderWidth: 8,
    borderRadius: KNOB / 2,
  },
});
