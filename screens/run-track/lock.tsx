import { Lock, LockOpen } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const HIGH = 60;
const KNOB = 84;
const SPRING = { stiffness: 320, damping: 32 };

/** Slide right to lock the screen for the pocket, back left to open it. A tap does nothing. */
export function LockSlide({
  locked,
  onLock,
}: {
  locked: boolean;
  onLock: (locked: boolean) => void;
}) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const run = Math.max(1, width - KNOB);
  const at = useSharedValue(locked ? 1 : 0);
  const from = locked ? 1 : 0;

  const settle = (to: number) => {
    "worklet";
    at.set(still ? to : withSpring(to, SPRING));
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    onUpdate: (event) => {
      "worklet";
      at.set(Math.min(1, Math.max(0, from + event.translationX / run)));
    },
    onFinalize: () => {
      "worklet";
      // Most of the way counts; a brush in the pocket runs back.
      const to = Math.abs(at.get() - from) > 0.7 ? 1 - from : from;
      settle(to);
      if (to !== from) scheduleOnRN(onLock, to === 1);
    },
  });

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * run }] }));
  const Icon = locked ? Lock : LockOpen;

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        accessible
        role="switch"
        aria-checked={locked}
        aria-label="Lock the screen"
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => {
          settle(1 - from);
          onLock(!locked);
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.slide}
      >
        <View style={[styles.words, locked ? { right: KNOB } : { left: KNOB }]}>
          <Text maxFontSizeMultiplier={1.15} style={styles.word}>
            {locked ? "Slide back to unlock" : "Slide to lock"}
          </Text>
        </View>
        <Animated.View style={[styles.knob, knob]}>
          <Icon size={24} strokeWidth={2.6} color={colors.cobalt} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slide: { height: HIGH, overflow: "hidden", backgroundColor: colors.deep },
  words: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.white },
  knob: {
    width: KNOB,
    height: HIGH,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
});
