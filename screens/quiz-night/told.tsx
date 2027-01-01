import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  answer: string;
  verdict: string;
  fact: string;
  then: string;
  /** On the dark tile the words are white. */
  dark: boolean;
  /** Milliseconds until the tile is large enough to read on. */
  wait: number;
  onNext: () => void;
};

/** What stands on the right answer once it has taken the whole field. */
export function Told({ answer, verdict, fact, then, dark, wait, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const seen = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    seen.set(still ? 1 : withDelay(wait, withTiming(1, { duration: 260 })));
  }, [seen, still, wait]);
  const come = useAnimatedStyle(() => ({ opacity: seen.get() }));
  const color = dark ? colors.white : colors.navy;

  return (
    <ScrollView
      // As wide as the page from the start, so the words do not wrap anew while the tile grows.
      style={{ width }}
      contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, 16) }]}
    >
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.answer, { color, fontSize: Math.min(width * 0.135, 60) }]}
      >
        {answer}
      </Text>
      <Animated.View aria-live="polite" style={[styles.words, come]}>
        <Text maxFontSizeMultiplier={1.2} style={[styles.verdict, { color }]}>
          {verdict}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={[styles.fact, { color }]}>
          {fact}
        </Text>
      </Animated.View>
      <Animated.View style={come}>
        <Button word={then} light={dark} onPress={onNext} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, gap: 8 },
  answer: { ...tight, fontFamily: fonts.fat, letterSpacing: -1.6 },
  words: { flexGrow: 1, gap: 2, paddingBottom: 8 },
  verdict: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 27 },
  fact: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26 },
});
