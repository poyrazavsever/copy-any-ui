import { ArrowLeft, Pause, Play, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Dish } from "./data";
import { BigButton, RoundButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { type Timer, useTimer } from "./use-timer";

type Props = {
  dish: Dish;
  /** Where to begin: the first step, unless somebody is already half-way. */
  step?: number;
  timer?: Timer;
  onClose: () => void;
  onDone: () => void;
};

/** Made to be read from the other side of the kitchen: one step, large, and its timer. */
export function Cook({ dish, step: first = 0, timer: running, onClose, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(first);
  const { timer, press } = useTimer(running);
  const step = dish.steps[at] ?? dish.steps[0];
  const last = at === dish.steps.length - 1;
  const mine = timer?.step === at ? timer : undefined;
  const size = Math.min(width * 0.124, height * 0.066, 54);
  const seconds = mine ? mine.left : (step.minutes ?? 0) * 60;

  return (
    <View style={styles.page}>
      <Level color={dish.ground} part={step.minutes ? seconds / (step.minutes * 60) : 1} />
      <View style={[styles.head, { paddingTop: insets.top + 8 }]}>
        <RoundButton icon={X} label="Stop cooking" onPress={onClose} />
        <Text maxFontSizeMultiplier={1.2} style={styles.where}>
          {`Step ${at + 1} of ${dish.steps.length}`}
        </Text>
        {timer && !mine && (
          <Pressable
            role="button"
            aria-label={`Timer of step ${timer.step + 1}, ${clock(timer.left)}`}
            onPress={() => setAt(timer.step)}
            style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.chipWord}>
              {timer.left === 0 ? "Time is up" : clock(timer.left)}
            </Text>
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.text, { fontSize: size, lineHeight: size * 1.12 }]}
        >
          {step.text}
        </Text>
      </ScrollView>

      {step.minutes && (
        <Pressable
          role="button"
          aria-label={`${mine?.running ? "Pause" : "Start"} the timer, ${clock(seconds)}`}
          onPress={() => press(at, step.minutes ?? 0)}
          style={({ pressed }) => [styles.timer, pressed && { opacity: 0.7 }]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.time, { fontSize: size * 1.55, lineHeight: size * 1.75 }]}
          >
            {clock(seconds)}
          </Text>
          <View style={styles.play}>
            {mine?.running ? (
              <Pause size={26} color={colors.onDark} fill={colors.onDark} />
            ) : (
              <Play size={26} color={colors.onDark} fill={colors.onDark} />
            )}
          </View>
        </Pressable>
      )}

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <RoundButton
          icon={ArrowLeft}
          label="Step before"
          off={at === 0}
          onPress={() => setAt(at - 1)}
        />
        <BigButton
          word={last ? "It is ready" : "Next step"}
          color={colors.olive}
          onPress={() => (last ? onDone() : setAt(at + 1))}
        />
      </View>
    </View>
  );
}

/** The colour of the page is the timer: it sinks as the time runs out. */
function Level({ color, part }: { color: string; part: number }) {
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const level = useSharedValue(part);
  useEffect(() => {
    // A second passes evenly; a new step fills or empties quickly.
    const small = Math.abs(level.get() - part) < 0.05;
    const easing = small ? Easing.linear : Easing.out(Easing.cubic);
    level.set(still ? part : withTiming(part, { duration: small ? 1000 : 420, easing }));
  }, [part, still, level]);
  const sink = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - level.get()) * height }],
  }));
  return (
    <Animated.View
      aria-hidden
      style={[StyleSheet.absoluteFill, { backgroundColor: color }, sink]}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16 },
  where: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.olive },
  chip: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.olive,
    borderRadius: 18,
  },
  chipWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.onDark,
  },
  body: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 28, paddingBottom: 12 },
  text: { ...tight, fontFamily: fonts.display, letterSpacing: -0.5, color: colors.olive },
  timer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingBottom: 14,
  },
  time: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: colors.olive,
  },
  play: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tomato,
    borderRadius: 26,
  },
  foot: { flexDirection: "row", gap: 8, paddingTop: 4, paddingHorizontal: 16 },
});
