import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const KNOB = 28;

type Props = { day: number; last: number; onChange: (day: number) => void };

/** The days so far as one line, from the first to today. */
export function Way({ day, last, onChange }: Props) {
  const [wide, setWide] = useState(0);
  const room = Math.max(wide - KNOB, 1);
  const part = last > 1 ? (day - 1) / (last - 1) : 1;
  const x = useSharedValue(0);
  useEffect(() => {
    x.set(part * room);
  }, [part, room, x]);

  const pick = (at: number) => {
    const next = Math.round(Math.min(Math.max((at - KNOB / 2) / room, 0), 1) * (last - 1)) + 1;
    if (next !== day) onChange(next);
  };
  const slide = usePanGesture({
    activeOffsetX: [-4, 4],
    onUpdate: (event) => {
      scheduleOnRN(pick, event.x);
    },
  });
  const tap = useTapGesture({
    onDeactivate: (event) => {
      scheduleOnRN(pick, event.x);
    },
  });
  const both = useSimultaneousGestures(slide, tap);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View>
      <GestureDetector gesture={both}>
        <View
          role="slider"
          aria-label="Look back at an earlier day"
          aria-valuemin={1}
          aria-valuemax={last}
          aria-valuenow={day}
          accessibilityValue={{ min: 1, max: last, now: day, text: `Day ${day}` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const next = day + (event.nativeEvent.actionName === "increment" ? 1 : -1);
            if (next >= 1 && next <= last) onChange(next);
          }}
          onLayout={(event) => setWide(event.nativeEvent.layout.width)}
          style={styles.slider}
        >
          <View style={styles.line} />
          {wide > 0 && <Animated.View style={[styles.knob, knob]} />}
        </View>
      </GestureDetector>
      <View style={styles.ends}>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          Day 1
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          Today
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slider: { height: 44, justifyContent: "center" },
  line: { height: 2, borderRadius: 1, backgroundColor: colors.white },
  knob: {
    position: "absolute",
    left: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: colors.white,
  },
  ends: { flexDirection: "row", justifyContent: "space-between", marginTop: -4, marginBottom: 14 },
  end: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.white },
});
