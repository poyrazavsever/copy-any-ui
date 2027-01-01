import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const KNOB = 44;
const STOPS = [-2, -1, 0, 1, 2];
const SPRING = { stiffness: 420, damping: 32 };

type Props = {
  name: string;
  low: string;
  high: string;
  value: number;
  onChange: (value: number) => void;
};

/** Five stops, right in the middle. Tap a place or drag the knob. */
export function Slide({ name, low, high, value, onChange }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const run = Math.max(1, width - KNOB);
  const to = ((value + 2) / 4) * run;
  const x = useSharedValue(to);
  const held = useSharedValue(false);
  const from = useSharedValue(0);

  useEffect(() => {
    if (!held.get()) x.set(still || width === 0 ? to : withSpring(to, SPRING));
  }, [to, still, width, held, x]);

  const pick = (next: number) => {
    const safe = Math.max(-2, Math.min(2, next));
    if (safe === value) return;
    onChange(safe);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  const pan = usePanGesture({
    // Up and down still scrolls the page.
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onBegin: (event) => {
      "worklet";
      from.set(event.y);
      held.set(true);
    },
    onUpdate: (event) => {
      "worklet";
      const next = Math.max(0, Math.min(run, event.x - KNOB / 2));
      x.set(next);
      scheduleOnRN(pick, Math.round((next / run) * 4) - 2);
    },
    onFinalize: (event) => {
      "worklet";
      held.set(false);
      // That was a scroll that began on the track.
      if (event.canceled && Math.abs(event.y - from.get()) > 12) return;
      const stop = Math.round((Math.max(0, Math.min(run, event.x - KNOB / 2)) / run) * 4);
      scheduleOnRN(pick, stop - 2);
      x.set(withSpring((stop / 4) * run, SPRING));
    },
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View>
      <GestureDetector gesture={pan}>
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label={name}
          aria-valuemin={-2}
          aria-valuemax={2}
          aria-valuenow={value}
          aria-valuetext={value === 0 ? "right" : value < 0 ? low : high}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            pick(value + (event.nativeEvent.actionName === "increment" ? 1 : -1))
          }
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={styles.track}
        >
          {STOPS.map((stop) => (
            <View key={stop} style={[styles.stop, stop === 0 && styles.right]} />
          ))}
          <Animated.View style={[styles.knob, move]} />
        </View>
      </GestureDetector>
      <View aria-hidden style={styles.ends}>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          {low}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          {high}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: KNOB / 2 - 1,
    borderRadius: 26,
    backgroundColor: colors.mist,
  },
  stop: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.glass },
  right: { height: 26, backgroundColor: colors.petrol },
  knob: {
    position: "absolute",
    left: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: colors.copper,
  },
  ends: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 6,
  },
  end: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.petrol },
});
