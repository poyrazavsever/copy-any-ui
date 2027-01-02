import * as Haptics from "expo-haptics";
import { KeyRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, radius, tight } from "./theme";

const HIGH = 68;
const GAP = 5;
const KNOB = HIGH - GAP * 2;
const SPRING = { stiffness: 260, damping: 32 };
/** How long the door stays open before it locks itself. */
const OPEN_FOR = 5000;

/** The room key. Slide it across to open; let go early and it runs back. `at` is 0 locked, 1 open. */
export function DoorKey({ at }: { at: SharedValue<number> }) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const run = Math.max(1, width - KNOB - GAP * 2);

  const settle = (to: number) => {
    "worklet";
    at.set(still ? to : withSpring(to, SPRING));
  };
  const unlock = () => {
    // Call your lock here, and only show the door as open when it answers.
    setOpen(true);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setOpen(false);
      at.set(still ? 0 : withSpring(0, SPRING));
    }, OPEN_FOR);
    return () => clearTimeout(timer);
  }, [open, still, at]);

  const pan = usePanGesture({
    enabled: !open,
    activeOffsetX: [-4, 4],
    onUpdate: (event) => {
      "worklet";
      at.set(Math.min(1, Math.max(0, event.translationX / run)));
    },
    onFinalize: () => {
      "worklet";
      if (at.get() > 0.8) {
        settle(1);
        scheduleOnRN(unlock);
      } else settle(0);
    },
  });

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * run }] }));
  const fill = useAnimatedStyle(() => ({ width: at.get() * run + KNOB }));
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(at.get(), [0.55, 1], [0, 90], "clamp")}deg` }],
  }));
  const word = useAnimatedStyle(() => ({
    opacity: interpolate(at.get(), [0, 0.25], [1, 0], "clamp"),
  }));
  const opened = useAnimatedStyle(() => ({
    opacity: interpolate(at.get(), [0.85, 1], [0, 1], "clamp"),
  }));

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        accessible
        role="button"
        aria-label={open ? "The door is open" : "Open the door"}
        aria-live="polite"
        aria-disabled={open}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => {
          settle(1);
          unlock();
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.track}
      >
        <Animated.View style={[styles.words, { paddingLeft: KNOB }, word]}>
          <Text maxFontSizeMultiplier={1.15} style={[styles.word, { color: colors.onOlive }]}>
            Slide to open
          </Text>
        </Animated.View>
        <Animated.View style={[styles.fill, fill]} />
        <Animated.View style={[styles.words, { paddingRight: KNOB }, opened]}>
          <Text maxFontSizeMultiplier={1.15} style={styles.word}>
            Open, come in
          </Text>
        </Animated.View>
        <Animated.View style={[styles.knob, knob]}>
          <Animated.View style={turn}>
            <KeyRound size={26} strokeWidth={1.9} color={colors.onBrass} />
          </Animated.View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HIGH,
    overflow: "hidden",
    backgroundColor: colors.olive,
    borderRadius: radius + 3,
  },
  fill: {
    position: "absolute",
    top: GAP,
    left: GAP,
    height: KNOB,
    backgroundColor: colors.brass,
    borderRadius: radius,
  },
  words: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.onBrass },
  knob: {
    position: "absolute",
    top: GAP,
    left: GAP,
    width: KNOB,
    height: KNOB,
    alignItems: "center",
    justifyContent: "center",
  },
});
