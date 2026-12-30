import { useEffect } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { Word } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  word: Word;
  height: number;
  /** 0 on the deck, 1 thrown off the side. */
  gone: SharedValue<number>;
  wrong: boolean;
  last: boolean;
};

/** The top card of the deck. It lifts off the blue one when it appears and shakes at a wrong answer. */
export function WordCard({ word, height, gone, wrong, last }: Props) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const up = useSharedValue(still ? 1 : 0);
  const shake = useSharedValue(0);

  useEffect(() => {
    // The card before this one was thrown off; reset only now, so it never flashes back.
    gone.set(0);
    up.set(still ? 1 : withSpring(1, { mass: 1, damping: 14, stiffness: 190 }));
  }, [still, up, gone]);

  useEffect(() => {
    if (!wrong || still) return;
    const beat = (to: number) =>
      withTiming(to, { duration: 65, easing: Easing.inOut(Easing.quad) });
    shake.set(withSequence(beat(1), beat(-1), beat(0.6), beat(-0.4), beat(0)));
  }, [wrong, still, shake]);

  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: shake.get() * 11 + gone.get() * (width + 60) },
      { translateY: -gone.get() * 50 },
      { rotate: `${(up.get() - 1) * 6 + gone.get() * 16}deg` },
      { scale: 0.98 + up.get() * 0.02 },
    ],
  }));
  const size = Math.min(width * 0.158, height * 0.3, 68);

  return (
    <View style={{ height }}>
      {!last && <View style={[styles.card, styles.under]} />}
      <Animated.View style={[styles.card, styles.top, move]}>
        <Text
          role="heading"
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.1}
          style={[styles.word, { fontSize: size, lineHeight: size * 1.25 }]}
        >
          {word.word}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.line}>
          {word.line}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...StyleSheet.absoluteFill, borderRadius: 22 },
  under: { backgroundColor: colors.ink, transform: [{ rotate: "-6deg" }, { scale: 0.98 }] },
  top: { justifyContent: "flex-end", padding: 24, backgroundColor: colors.paper },
  word: { ...tight, fontFamily: fonts.bold, letterSpacing: -2, color: colors.ink },
  line: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.inkSoft },
});
