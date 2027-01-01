import { RotateCw, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Phrase, Tongue } from "./data";
import { colors, fonts, tight } from "./theme";

const LINE = 1.14;

/** About how wide a word of this font is, in parts of its size. */
const wide = (word: string) =>
  [...word].reduce((sum, letter) => {
    if ("iıl.,!'".includes(letter)) return sum + 0.34;
    if ("¿?".includes(letter)) return sum + 0.56;
    if ("rtfj".includes(letter)) return sum + 0.42;
    if ("mwMW".includes(letter)) return sum + 0.9;
    return sum + (letter === letter.toLowerCase() ? 0.64 : 0.78);
  }, 0);

/** The largest size at which the words fit. */
function fitSize(words: string, width: number, height: number) {
  for (let size = 200; size > 30; size -= 2) {
    const room = width / size;
    let lines = 1;
    let used = 0;
    let fits = true;
    for (const word of words.split(" ").map(wide)) {
      if (word > room) fits = false;
      if (used > 0 && used + 0.28 + word > room) {
        lines += 1;
        used = word;
      } else used += (used > 0 ? 0.28 : 0) + word;
    }
    if (fits && lines * size * LINE <= height) return size;
  }
  return 30;
}

type Props = { phrase: Phrase; tongue: Tongue; onClose: () => void };

/** One phrase as large as the phone. It lies sideways, so turn the phone and hold it up. */
export function Show({ phrase, tongue, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  /** Quarter turns. The other way round is for who holds the phone in the left hand. */
  const [turn, setTurn] = useState(1);
  const at = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    at.set(
      still
        ? turn
        : withDelay(80, withTiming(turn, { duration: 460, easing: Easing.out(Easing.cubic) })),
    );
  }, [turn, still, at]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${at.get() * 90}deg` }] }));

  const words = phrase[tongue].words;
  // The buttons stand at the top and the bottom of the phone, the words get all between them.
  const edge = Math.max(insets.top, insets.bottom, 12) + 64;
  const long = height - edge * 2;
  const tall = width - 40;
  const size = fitSize(words, long, tall - 44);

  return (
    <View style={styles.page}>
      <Animated.View
        style={[
          styles.card,
          { width: long, height: tall, left: (width - long) / 2, top: (height - tall) / 2 },
          style,
        ]}
      >
        <Text
          role="heading"
          allowFontScaling={false}
          style={[styles.words, { fontSize: size, lineHeight: size * LINE }]}
        >
          {words}
        </Text>
        <Text allowFontScaling={false} style={styles.english}>
          {phrase.en}
        </Text>
      </Animated.View>
      <Pressable
        role="button"
        aria-label="Close"
        onPress={onClose}
        style={({ pressed }) => [
          styles.round,
          { top: insets.top + 8, left: 20 },
          pressed && { opacity: 0.6 },
        ]}
      >
        <X size={26} strokeWidth={2.2} color={colors.ice} />
      </Pressable>
      <Pressable
        role="button"
        aria-label="Turn it the other way"
        onPress={() => setTurn(turn === 1 ? -1 : 1)}
        style={({ pressed }) => [
          styles.round,
          { bottom: Math.max(insets.bottom, 12) + 4, right: 20 },
          pressed && { opacity: 0.6 },
        ]}
      >
        <RotateCw size={24} strokeWidth={2.2} color={colors.ice} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  card: { position: "absolute", justifyContent: "center", gap: 12 },
  words: { ...tight, fontFamily: fonts.strong, letterSpacing: -2, color: colors.ice },
  english: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 22,
    lineHeight: 30,
    color: colors.tomato,
  },
  round: {
    position: "absolute",
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#22384A",
    borderRadius: 26,
  },
});
