import { Lock, LockOpen } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const HIGH = 76;
const GAP = 6;
const KNOB = HIGH - GAP * 2;
/** No overshoot: the stem would swing through the back wheel. */
const SPRING = { stiffness: 210, damping: 26, overshootClamping: true };

type Props = { at: SharedValue<number>; locked: boolean; onLocked: (locked: boolean) => void };

/** Slide right to lock, back left to unlock. `at` runs from 0 to 1 and folds the scooter too. */
export function LockSlide({ at, locked, onLocked }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const run = Math.max(1, width - KNOB - GAP * 2);
  const from = useSharedValue(0);

  const settle = (on: boolean) => {
    "worklet";
    const to = on ? 1 : 0;
    at.set(still ? to : withSpring(to, SPRING));
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    onActivate: () => {
      "worklet";
      // Starts from where the knob is, so it can be caught on its way.
      from.set(at.get());
    },
    onUpdate: (event) => {
      "worklet";
      at.set(Math.min(1, Math.max(0, from.get() + event.translationX / run)));
    },
    onDeactivate: () => {
      "worklet";
      // It has to go most of the way; a short slide runs back.
      const on = locked ? at.get() > 0.3 : at.get() > 0.7;
      settle(on);
      if (on !== locked) scheduleOnRN(onLocked, on);
    },
  });
  const flip = () => {
    settle(!locked);
    onLocked(!locked);
  };

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * run }] }));
  // The words are gone before the knob runs over them.
  const word = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - Math.abs(at.get() - (locked ? 1 : 0)) * 6),
  }));
  const Icon = locked ? Lock : LockOpen;

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        accessible
        role="switch"
        aria-checked={locked}
        aria-label="Lock the scooter"
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={flip}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.slide}
      >
        <Animated.View style={[styles.words, locked ? styles.beforeKnob : styles.afterKnob, word]}>
          <Text maxFontSizeMultiplier={1.2} style={styles.word}>
            {locked ? "Slide back to unlock" : "Slide to lock"}
          </Text>
        </Animated.View>
        <Animated.View style={[styles.knob, knob]}>
          <Icon size={27} strokeWidth={2.5} color={colors.night} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slide: { height: HIGH, overflow: "hidden", backgroundColor: colors.cobalt, borderRadius: 24 },
  words: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  afterKnob: { left: KNOB },
  beforeKnob: { right: KNOB },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  knob: {
    position: "absolute",
    top: GAP,
    left: GAP,
    width: KNOB,
    height: KNOB,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.yellow,
    borderRadius: 19,
  },
});
