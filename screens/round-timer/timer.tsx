import * as Haptics from "expo-haptics";
import { SkipBack, SkipForward, SlidersHorizontal } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { indexAt } from "./clock";
import { moveOf } from "./data";
import { Numerals } from "./numerals";
import { IconButton } from "./parts";
import { clockText, lengthOf, type Plan, type Step } from "./plan";
import { fonts, phases, tight } from "./theme";
import type { Running } from "./use-clock";
import { useDrain } from "./use-drain";

type TimerPageProps = { plan: Plan; steps: Step[]; clock: Running; onRounds: () => void };

/** The whole screen is the clock: its colour says what to do, its level how long still. */
export function TimerPage({ plan, steps, clock, onRounds }: TimerPageProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [full, setFull] = useState(0);
  const index = indexAt(steps, clock.at);
  const step = steps[index];
  const next = steps[index + 1];
  const look = phases[step.kind];
  const left = Math.ceil(step.start + step.length - clock.at / 1000);
  const level = useDrain(step, clock);
  const x = useSharedValue(0);
  const swiped = useRef(0);

  // Felt, not only seen. For a beep add expo-audio here; to keep the screen on, expo-keep-awake.
  useEffect(() => {
    if (clock.running && left <= 3) Haptics.selectionAsync().catch(() => {});
  }, [clock.running, left]);

  const jump = (way: 1 | -1) => {
    clock.skip(way);
    if (!still) x.set(withSequence(withTiming(way * 60, { duration: 0 }), withSpring(0, SETTLE)));
  };
  // The end of a swipe can also count as a tap; this tells them apart.
  const noteSwipe = () => {
    swiped.current = Date.now();
  };
  const tap = () => {
    if (Date.now() - swiped.current < 250) return;
    if (clock.running) clock.pause();
    else clock.play();
  };

  const pan = usePanGesture({
    activeOffsetX: [-14, 14],
    failOffsetY: [-30, 30],
    onUpdate: (event) => {
      if (!still) x.set(event.translationX * 0.7);
    },
    onDeactivate: (event) => {
      scheduleOnRN(noteSwipe);
      const thrown = event.translationX + event.velocityX * 0.15;
      if (Math.abs(thrown) > width * 0.25) scheduleOnRN(jump, thrown < 0 ? 1 : -1);
      else x.set(withSpring(0, SETTLE));
    },
  });

  const drain = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - level.get()) * full }],
  }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const move = moveOf(step);
  const place = `Round ${step.round} of ${plan.rounds}, set ${step.set} of ${plan.sets}`;
  const word = step.kind === "work" ? move : step.kind === "rest" ? "Rest" : "Get ready";
  const note = step.kind === "work" || !next ? place : `Then ${moveOf(next).toLowerCase()}`;
  const size = Math.min(width * 0.135, 58);

  return (
    <GestureDetector gesture={pan}>
      <View
        style={[styles.page, { backgroundColor: look.empty }]}
        onLayout={(event) => setFull(event.nativeEvent.layout.height)}
      >
        <Animated.View style={[styles.fill, { backgroundColor: look.fill }, drain]} />
        <Pressable
          role="button"
          aria-label={clock.running ? "Pause" : "Go on"}
          onPress={tap}
          style={styles.fill}
        />
        <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <Animated.View style={[styles.words, slide]}>
            <Text
              role="heading"
              aria-live="polite"
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={1}
              style={[styles.word, { fontSize: size, lineHeight: size * 1.25, color: look.ink }]}
            >
              {clock.running ? word : "Paused"}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[styles.note, { color: look.ink }]}>
              {clock.running ? note : `${word}, round ${step.round} of ${plan.rounds}`}
            </Text>
          </Animated.View>
          <IconButton
            Icon={SlidersHorizontal}
            label="Change the rounds"
            color={look.ink}
            onPress={onRounds}
          />
        </View>
        <Animated.View
          role="timer"
          aria-label={`${left} seconds left`}
          style={[styles.number, slide]}
          onLayout={(event) => setBox(event.nativeEvent.layout)}
        >
          <Numerals text={String(left)} width={box.width} height={box.height} color={look.ink} />
        </Animated.View>
        <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <IconButton Icon={SkipBack} label="Back" color={look.ink} onPress={() => jump(-1)} />
          <View style={styles.hint}>
            <Text maxFontSizeMultiplier={1.2} style={[styles.left, { color: look.ink }]}>
              {clockText(Math.ceil(lengthOf(steps) - clock.at / 1000))} to go
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[styles.note, { color: look.ink }]}>
              {clock.running ? "Tap to pause" : "Tap to go on"}
            </Text>
          </View>
          <IconButton Icon={SkipForward} label="Skip" color={look.ink} onPress={() => jump(1)} />
        </View>
      </View>
    </GestureDetector>
  );
}

const SETTLE = { stiffness: 260, damping: 28 };

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden" },
  fill: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  // Taps on the words and the number go through to the page, which pauses.
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingLeft: 20,
    paddingRight: 10,
    pointerEvents: "box-none",
  },
  words: { flex: 1, pointerEvents: "none" },
  word: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.5 },
  note: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
  },
  number: { flex: 1, marginHorizontal: 20, marginTop: 20, marginBottom: 16, pointerEvents: "none" },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    pointerEvents: "box-none",
  },
  hint: { flex: 1, alignItems: "center", pointerEvents: "none" },
  left: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
  },
});
