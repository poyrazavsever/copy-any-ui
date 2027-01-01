import { Lock, LockOpen } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const HIGH = 72;
const KNOB = 60;
const GAP = (HIGH - KNOB) / 2;
const SPRING = { stiffness: 300, damping: 30 };

/** Slide all the way to lock. Let go too early and it runs back. */
export function LockSlide({ locked, onLock }: { locked: boolean; onLock: () => void }) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const run = Math.max(1, width - KNOB - GAP * 2);
  const at = useSharedValue(locked ? 1 : 0);

  const settle = (to: number) => {
    "worklet";
    at.set(still ? to : withSpring(to, SPRING));
  };
  const pan = usePanGesture({
    enabled: !locked,
    activeOffsetX: [-4, 4],
    onUpdate: (event) => {
      "worklet";
      at.set(Math.min(1, Math.max(0, event.translationX / run)));
    },
    onFinalize: () => {
      "worklet";
      if (at.get() > 0.82) {
        settle(1);
        scheduleOnRN(onLock);
      } else settle(0);
    },
  });
  const lockNow = () => {
    settle(1);
    onLock();
  };

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * run }] }));
  const fill = useAnimatedStyle(() => ({ width: at.get() * run + KNOB + GAP * 2 }));
  const word = useAnimatedStyle(() => ({
    opacity: interpolate(at.get(), [0, 0.2], [1, 0], "clamp"),
  }));
  const Icon = locked ? Lock : LockOpen;

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        accessible
        role="button"
        aria-label={locked ? "Bike locked" : "Lock the bike"}
        aria-disabled={locked}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={lockNow}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.slide}
      >
        <Animated.View style={[styles.fill, fill]} />
        <Animated.View style={[styles.words, word]}>
          <Text maxFontSizeMultiplier={1.15} style={styles.word}>
            Slide to lock
          </Text>
        </Animated.View>
        {locked && (
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.15} style={[styles.word, { color: colors.ink }]}>
              Locked
            </Text>
          </View>
        )}
        <Animated.View style={[styles.knob, knob]}>
          <Icon size={26} strokeWidth={2.4} color={colors.ink} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slide: { height: HIGH, overflow: "hidden", backgroundColor: colors.night, borderRadius: 26 },
  fill: { position: "absolute", height: HIGH, backgroundColor: colors.pink, borderRadius: 26 },
  words: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.heavy, fontSize: 18, color: colors.white },
  knob: {
    position: "absolute",
    top: GAP,
    left: GAP,
    width: KNOB,
    height: KNOB,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 21,
  },
});
