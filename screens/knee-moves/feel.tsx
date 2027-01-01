import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { PHYSIO, TOO_MUCH } from "./data";
import { colors, fonts, tight } from "./theme";

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const HIGH = 56;
/** Small enough to leave the numbers beside it readable. */
const THUMB = 42;

const words = (value: number) =>
  value <= 2
    ? "Hardly any pain."
    : value <= 4
      ? "There, but fine to move."
      : "It hurts quite a bit.";

/** How the knee feels, from one to ten. Slide or tap. */
export function Feel({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(0);
  const step = (wide - HIGH) / (ALL.length - 1);
  const target = (value - 1) * step;
  const x = useSharedValue(target);

  useEffect(() => {
    x.set(still || x.get() === 0 ? target : withSpring(target, { stiffness: 320, damping: 28 }));
  }, [target, still, x]);

  const pick = (at: number) => {
    const next = Math.min(Math.max(Math.round((at - HIGH / 2) / step) + 1, 1), 10);
    if (next !== value) onChange(next);
  };
  const slide = usePanGesture({
    activeOffsetX: [-5, 5],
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
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        How does the knee feel?
      </Text>
      <GestureDetector gesture={both}>
        <View
          role="slider"
          aria-label="How the knee feels, one is calm, ten is very painful"
          aria-valuemin={1}
          aria-valuemax={10}
          aria-valuenow={value}
          accessibilityValue={{ min: 1, max: 10, now: value }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const next = value + (event.nativeEvent.actionName === "increment" ? 1 : -1);
            if (next >= 1 && next <= 10) onChange(next);
          }}
          onLayout={(event) => setWide(event.nativeEvent.layout.width)}
          style={styles.track}
        >
          {wide > 0 && <Animated.View style={[styles.thumb, thumb]} />}
          {ALL.map((one) => (
            <Text
              key={one}
              allowFontScaling={false}
              style={[styles.number, { width: step || undefined }, one === value && styles.on]}
            >
              {one}
            </Text>
          ))}
        </View>
      </GestureDetector>
      <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.words}>
        {value >= TOO_MUCH
          ? `That is a lot. Leave the moves for today and call ${PHYSIO}.`
          : words(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { ...tight, fontFamily: fonts.big, fontSize: 21, lineHeight: 28, color: colors.blue },
  track: {
    height: HIGH,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: HIGH / 2,
    backgroundColor: colors.white,
  },
  thumb: {
    position: "absolute",
    left: (HIGH - THUMB) / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.coral,
  },
  number: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.muted,
  },
  on: { fontFamily: fonts.big, fontSize: 22, color: colors.blue },
  words: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.blue,
  },
});
