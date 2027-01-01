import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Card } from "./data";
import { Face } from "./face";
import { RADIUS } from "./pile";
import { colors, fonts, tight } from "./theme";

type Props = {
  card: Card;
  /** What lies below it. */
  next?: Card;
  /** Set by the buttons below the card: throws it the same way a finger does. */
  thrown: -1 | 0 | 1;
  onAnswer: (known: boolean) => void;
};

/** Tap turns the card, a swipe answers: left for again, right for known. Give it a `key` per card. */
export function SwipeCard({ card, next, thrown, onAnswer }: Props) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const [turned, setTurned] = useState(false);
  const turn = useSharedValue(0);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const gone = useSharedValue(false);

  useEffect(() => {
    const to = turned ? 1 : 0;
    turn.set(still ? to : withSpring(to, { stiffness: 190, damping: 25 }));
  }, [turned, still, turn]);

  const leave = useCallback(
    (way: number) => {
      "worklet";
      if (gone.get()) return;
      gone.set(true);
      x.set(
        withTiming(
          way * width * 1.25,
          { duration: still ? 0 : 260, easing: Easing.out(Easing.quad) },
          () => scheduleOnRN(onAnswer, way > 0),
        ),
      );
    },
    [gone, x, width, still, onAnswer],
  );

  useEffect(() => {
    if (thrown) leave(thrown);
  }, [thrown, leave]);

  const pan = usePanGesture({
    minDistance: 8,
    onUpdate: (event) => {
      "worklet";
      if (gone.get()) return;
      x.set(event.translationX);
      y.set(event.translationY * 0.25);
    },
    onDeactivate: (event) => {
      "worklet";
      const far = Math.abs(event.translationX) > width * 0.28;
      const fast = Math.abs(event.velocityX) > 700 && Math.abs(event.translationX) > 30;
      if (far || fast) return leave(Math.sign(event.translationX));
      x.set(withSpring(0, { stiffness: 220, damping: 20 }));
      y.set(withSpring(0, { stiffness: 220, damping: 20 }));
    },
  });
  const tap = useTapGesture({
    onActivate: () => {
      "worklet";
      scheduleOnRN(setTurned, !turned);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { rotate: `${(x.get() / width) * 14}deg` },
    ],
  }));
  // Two faces that swap when the card stands on its edge; works the same on both systems.
  const front = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 1 : 0,
    transform: [{ perspective: 1400 }, { rotateY: `${turn.get() * 180}deg` }],
  }));
  const back = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 0 : 1,
    transform: [{ perspective: 1400 }, { rotateY: `${turn.get() * 180 - 180}deg` }],
  }));
  // The next question stays hidden while this card only turns.
  const below = useAnimatedStyle(() => ({ opacity: Math.abs(x.get()) > 2 ? 1 : 0 }));
  const again = useAnimatedStyle(() => ({
    opacity: interpolate(x.get(), [-90, -30], [1, 0], "clamp"),
  }));
  const known = useAnimatedStyle(() => ({
    opacity: interpolate(x.get(), [30, 90], [0, 1], "clamp"),
  }));

  return (
    <>
      {next && (
        <View aria-hidden style={[StyleSheet.absoluteFill, styles.below]}>
          <Animated.View style={[styles.fill, below]}>
            <Face text={next.front} note="Tap to turn" />
          </Animated.View>
        </View>
      )}
      <GestureDetector gesture={gesture}>
        <Animated.View
          role="button"
          accessible
          tabIndex={0}
          aria-live="polite"
          aria-label={
            turned ? `${card.back}. ${card.note ?? ""}` : `${card.front} Tap to see the answer.`
          }
          accessibilityActions={[{ name: "activate" }]}
          onAccessibilityAction={() => setTurned(!turned)}
          style={[StyleSheet.absoluteFill, body]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, front]}>
            <Face text={card.front} note="Tap to turn" />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, back]}>
            <Face text={card.back} note={card.note} answer />
          </Animated.View>
          {/* What letting go would mean. */}
          <Animated.View aria-hidden style={[styles.stamp, styles.again, again]}>
            <Text style={[styles.word, { color: colors.ink }]}>Again</Text>
          </Animated.View>
          <Animated.View aria-hidden style={[styles.stamp, styles.known, known]}>
            <Text style={[styles.word, { color: colors.card }]}>Known</Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  below: { borderRadius: RADIUS, backgroundColor: colors.card },
  stamp: {
    position: "absolute",
    bottom: "30%",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: colors.card,
    pointerEvents: "none",
  },
  again: { right: 20, backgroundColor: colors.orange },
  known: { left: 20, backgroundColor: colors.blue },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 22 },
});
