import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { Lexend_700Bold } from "@expo-google-fonts/lexend/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Answer } from "./answer";
import { Face } from "./face";
import { fonts, ink, MOODS, tight } from "./theme";
import { Week } from "./week";

/** The days before today, and where the face starts. Moods go from 0 (awful) to 4 (great). */
const WEEK = [
  { day: "Monday", mood: 2 },
  { day: "Tuesday", mood: 1 },
  { day: "Wednesday", mood: 0 },
  { day: "Thursday", mood: 2 },
  { day: "Friday", mood: 3 },
  { day: "Saturday", mood: 4 },
];
const TODAY = "Sunday";
const START = 3;

const SCREENS = MOODS.map((mood) => mood.screen);
const SETTLE = { stiffness: 210, damping: 17 };

export default function MoodCheck() {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_600SemiBold, Lexend_700Bold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const mood = useSharedValue(START);
  const from = useSharedValue(START);
  const pullX = useSharedValue(0);
  const pullY = useSharedValue(0);
  const [chosen, setChosen] = useState(START);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [face, setFace] = useState(0);

  useAnimatedReaction(
    () => Math.min(4, Math.max(0, Math.round(mood.get()))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setChosen, now);
    },
  );

  const choose = (to: number) => {
    const next = Math.min(4, Math.max(0, to));
    mood.set(still ? next : withSpring(next, SETTLE));
  };
  // Up or to the right is better, down or to the left is worse.
  const travel = Math.min(width, height * 0.5) * 0.8;
  const pan = usePanGesture({
    enabled: !saved,
    minDistance: 4,
    onActivate: () => {
      "worklet";
      from.set(mood.get());
    },
    onUpdate: (event) => {
      "worklet";
      const way = (event.translationX - event.translationY) / travel;
      mood.set(Math.min(4, Math.max(0, from.get() + way * 4)));
      if (still) return;
      pullX.set(Math.max(-18, Math.min(18, event.translationX * 0.12)));
      pullY.set(Math.max(-18, Math.min(18, event.translationY * 0.12)));
    },
    onFinalize: () => {
      "worklet";
      const rest = Math.round(mood.get());
      mood.set(still ? rest : withSpring(rest, SETTLE));
      pullX.set(withSpring(0, SETTLE));
      pullY.set(withSpring(0, SETTLE));
    },
  });

  const screen = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(mood.get(), [0, 1, 2, 3, 4], SCREENS),
  }));
  const pulled = useAnimatedStyle(() => ({
    transform: [{ translateX: pullX.get() }, { translateY: pullY.get() }],
  }));

  if (!ready) return <View style={[styles.fill, { backgroundColor: SCREENS[START] }]} />;

  const small = height < 640;
  const wordSize = Math.min(width * 0.2, height * 0.1, 88);
  const word = MOODS[chosen]?.word ?? "";
  const step = (event: { nativeEvent: { actionName: string } }) =>
    choose(chosen + (event.nativeEvent.actionName === "increment" ? 1 : -1));

  return (
    <GestureHandlerRootView style={styles.fill}>
      <Animated.View style={[styles.fill, screen]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={[
            styles.body,
            {
              paddingTop: insets.top + (small ? 6 : 14),
              paddingBottom: Math.max(insets.bottom, 14),
            },
          ]}
        >
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.question}>
            {saved ? "That was your week" : "How was today?"}
          </Text>

          <Text maxFontSizeMultiplier={1.2} style={styles.hint}>
            {saved ? `${TODAY} is in` : "Drag the face until it fits"}
          </Text>

          <GestureDetector gesture={pan}>
            <View
              role="slider"
              accessible
              tabIndex={0}
              aria-label="How today was. Drag up for better, down for worse"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={chosen}
              aria-valuetext={word}
              accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
              onAccessibilityAction={step}
              onLayout={(event: LayoutChangeEvent) => {
                const room = event.nativeEvent.layout;
                setFace(Math.min(room.width + 12, room.height));
              }}
              style={styles.stage}
            >
              <Animated.View style={[styles.face, pulled]}>
                {face > 0 && <Face mood={mood} size={face} />}
              </Animated.View>
            </View>
          </GestureDetector>

          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.word, { fontSize: wordSize, lineHeight: wordSize * 1.12 }]}
          >
            {word}
          </Text>

          {saved ? (
            <View style={styles.lower}>
              <Week days={[...WEEK, { day: TODAY, mood: chosen }]} size={(width - 48 - 24) / 7} />
              {note.trim() !== "" && (
                <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.kept}>
                  {note.trim()}
                </Text>
              )}
            </View>
          ) : (
            <View style={styles.lower}>
              <Answer chosen={chosen} note={note} onChoose={choose} onNote={setNote} />
            </View>
          )}

          <Pressable
            role="button"
            onPress={() => setSaved(!saved)}
            style={({ pressed }) => [
              styles.save,
              small && { height: 54 },
              saved && styles.change,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Text maxFontSizeMultiplier={1.3} style={[styles.saveWord, saved && { color: ink }]}>
              {saved ? "Change today" : "Save today"}
            </Text>
          </Pressable>
        </KeyboardAvoidingView>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: "hidden" },
  body: { flex: 1, paddingHorizontal: 24 },
  question: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: ink,
  },
  hint: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: ink },
  stage: { flex: 1, minHeight: 120, marginTop: 10, justifyContent: "center" },
  face: { alignItems: "center", marginHorizontal: -6 },
  word: { ...tight, fontFamily: fonts.display, letterSpacing: -3, color: ink },
  lower: { minHeight: 104, justifyContent: "space-between" },
  kept: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: ink },
  save: {
    height: 62,
    marginTop: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ink,
    borderWidth: 2.5,
    borderColor: ink,
    borderRadius: 18,
  },
  change: { backgroundColor: "transparent" },
  saveWord: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: "#FFFFFF" },
});
