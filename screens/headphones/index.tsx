import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Dial } from "./dial";
import { colors, fonts, tight } from "./theme";

/** What is left of the outside at each part of the dial. `to` is where the part ends, in percent. */
const HEARD = [
  { to: 9, what: "everything" },
  { to: 34, what: "a softer street" },
  { to: 59, what: "voices, far off" },
  { to: 89, what: "a low hum" },
  { to: 100, what: "just the music" },
];
const BATTERY = "31 hours\nleft";
const START = 0;

export default function Headphones() {
  const [ready] = useFonts({ Sora_700Bold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const level = useSharedValue(START);
  const [percent, setPercent] = useState(START * 100);

  // Dusk is short: most of the dial is clearly day or clearly night.
  const dark = useDerivedValue(() => {
    const at = Math.min(Math.max((level.get() - 0.3) / 0.36, 0), 1);
    return at * at * (3 - 2 * at);
  });
  // The finger moves the dial without React; the words follow in steps of five.
  useAnimatedReaction(
    () => Math.round(Math.min(Math.max(level.get(), 0), 1) * 20) * 5,
    (now, before) => {
      if (now !== before) scheduleOnRN(setPercent, now);
    },
  );

  const screen = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(dark.get(), [0, 1], [colors.day, colors.night]),
  }));
  const ink = useAnimatedStyle(() => ({
    color: interpolateColor(dark.get(), [0.46, 0.54], [colors.onDay, colors.onNight]),
  }));

  if (!ready) return <View style={[styles.screen, { backgroundColor: colors.day }]} />;

  const turnTo = (next: number) => {
    const to = Math.min(Math.max(next, 0), 1);
    level.set(still ? to : withSpring(to, { stiffness: 60, damping: 15, overshootClamping: true }));
  };
  const heard = HEARD.find((part) => percent <= part.to) ?? HEARD[0];
  const size = Math.min(width * 0.112, height * 0.058, 48);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Animated.View
        style={[
          styles.screen,
          { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) + 8 },
          screen,
        ]}
      >
        <View style={styles.stage}>
          <Dial
            level={level}
            dark={dark}
            percent={percent}
            says={`You hear ${heard.what}`}
            onStep={(by) => turnTo(percent / 100 + by)}
          >
            <Animated.Text maxFontSizeMultiplier={1.1} style={[styles.battery, ink]}>
              {BATTERY}
            </Animated.Text>
          </Dial>
        </View>

        <View style={styles.ends}>
          <Pressable role="button" onPress={() => turnTo(0)} style={styles.end}>
            <Animated.Text maxFontSizeMultiplier={1.3} style={[styles.endText, ink]}>
              Hear everything
            </Animated.Text>
          </Pressable>
          <Pressable role="button" onPress={() => turnTo(1)} style={styles.end}>
            <Animated.Text maxFontSizeMultiplier={1.3} style={[styles.endText, ink]}>
              Quiet
            </Animated.Text>
          </Pressable>
        </View>

        <Animated.Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.12 }, ink]}
        >
          {`You hear\n${heard.what}`}
        </Animated.Text>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden" },
  stage: { flex: 1, paddingHorizontal: 16 },
  title: {
    ...tight,
    paddingHorizontal: 24,
    paddingTop: 18,
    fontFamily: fonts.bold,
    letterSpacing: -1.6,
  },
  battery: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 23,
    textAlign: "center",
  },
  ends: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24 },
  end: { minWidth: 48, minHeight: 48, justifyContent: "center" },
  endText: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 25 },
});
