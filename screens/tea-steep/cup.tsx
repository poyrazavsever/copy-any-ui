import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, isLow, type Liking, nextFirst, ORDER, pots, type Tea } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

const LIKINGS: { value: Liking; word: string }[] = [
  { value: 1, word: "Too light" },
  { value: 0, word: "Right" },
  { value: -1, word: "Too strong" },
];

type Props = {
  tea: Tea;
  /** How many times these leaves were used. */
  used: number;
  liking: Liking;
  onLiking: (liking: Liking) => void;
  onAgain: () => void;
  onShelf: () => void;
};

/** What the same leaves still give, how it was, and what is left in the tin. */
export function Cup({ tea, used, liking, onLiking, onAgain, onShelf }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const next = tea.draws[used];
  const first = nextFirst(tea, liking);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 4 }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Back color={colors.pure} onPress={onShelf} />
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          {next ? "Keep the leaves" : "These leaves are done"}
        </Text>
        <View
          style={[styles.glasses, { height: Math.max(150, height * (height > 780 ? 0.34 : 0.28)) }]}
        >
          {tea.draws.map((seconds, index) => (
            <View
              key={ORDER[index]}
              accessible
              aria-label={`${ORDER[index]}, ${clock(seconds)}${index < used ? ", done" : ""}`}
              style={styles.one}
            >
              <View style={styles.glass}>
                {index < used && <Fill color={tea.color} strength={1 - index * 0.2} />}
              </View>
              <Text maxFontSizeMultiplier={1.1} style={styles.seconds}>
                {clock(seconds)}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.rest}>
          <View role="radiogroup" aria-label="How was the first one?" style={styles.likings}>
            {LIKINGS.map(({ value, word }) => {
              const on = value === liking;
              return (
                <Pressable
                  key={word}
                  role="radio"
                  aria-checked={on}
                  onPress={() => onLiking(value)}
                  style={[styles.liking, on && { backgroundColor: tea.color }]}
                >
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.likingWord, on && !tea.dark && { color: colors.ink }]}
                  >
                    {word}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.line}>
            {liking === 0 ? `Next pot again ${clock(first)}` : `Next pot ${clock(first)}`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={[styles.line, styles.quiet]}>
            {isLow(tea)
              ? `Running low, ${tea.left} g for ${pots(tea)} more`
              : `${tea.left} g in the tin, ${pots(tea)} more pots`}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {next ? (
          <Button word={`${ORDER[used]} cup, ${clock(next)}`} onPress={onAgain} />
        ) : (
          <Button word="Back to the tins" onPress={onShelf} />
        )}
      </View>
    </View>
  );
}

function Fill({ color, strength }: { color: string; strength: number }) {
  const still = useReducedMotion();
  const full = useSharedValue(still ? 1 : 0.4);
  useEffect(() => {
    full.set(still ? 1 : withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }));
  }, [still, full]);
  const rise = useAnimatedStyle(() => ({ height: `${full.get() * 84}%` }));
  return <Animated.View style={[{ backgroundColor: color, opacity: strength }, rise]} />;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.leaf },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  title: {
    ...tight,
    marginTop: 2,
    letterSpacing: -1.2,
    fontFamily: fonts.light,
    fontSize: 40,
    lineHeight: 46,
    color: colors.pure,
  },
  glasses: { flexDirection: "row", gap: 14, marginTop: 26 },
  one: { flex: 1, maxWidth: 130, gap: 8 },
  glass: {
    flex: 1,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: colors.leafLight,
  },
  seconds: {
    ...tight,
    fontFamily: fonts.light,
    fontSize: 30,
    lineHeight: 36,
    fontVariant: ["tabular-nums"],
    color: colors.pure,
  },
  rest: { marginTop: "auto", paddingTop: 22 },
  likings: { flexDirection: "row", borderRadius: 8, backgroundColor: colors.leafLight },
  liking: {
    flex: 1,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  likingWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.pure },
  line: {
    ...tight,
    marginTop: 14,
    fontFamily: fonts.body,
    fontSize: 22,
    lineHeight: 28,
    color: colors.pure,
  },
  quiet: { marginTop: 4, fontSize: 17, lineHeight: 24, color: colors.onLeaf },
  foot: { paddingHorizontal: 20, paddingTop: 10 },
});
