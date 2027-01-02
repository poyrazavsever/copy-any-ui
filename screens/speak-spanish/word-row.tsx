import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { articleColor, colors, fonts, tight } from "./theme";
import type { Level, Word } from "./words-data";

type Props = { word: Word; level: Level; size: number; onSit: (level: Level) => void };

/** A word as large as it is shaky. A tap turns it over to the English side. */
export function WordRow({ word, level, size, onSit }: Props) {
  const still = useReducedMotion();
  const [turned, setTurned] = useState(false);
  const turn = useSharedValue(0);

  useEffect(() => {
    const to = turned ? 1 : 0;
    turn.set(still ? to : withTiming(to, { duration: 360, easing: Easing.inOut(Easing.cubic) }));
  }, [turned, still, turn]);

  const front = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 1 : 0,
    transform: [{ perspective: 700 }, { rotateX: `${turn.get() * 180}deg` }],
  }));
  const back = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 0 : 1,
    transform: [{ perspective: 700 }, { rotateX: `${turn.get() * 180 - 180}deg` }],
  }));
  const sitsWell = level === 2;

  return (
    <Animated.View layout={LinearTransition.duration(320)}>
      <Pressable
        role="button"
        aria-label={turned ? word.en : `${word.article} ${word.es}`}
        aria-expanded={turned}
        onPress={() => setTurned(!turned)}
        style={styles.row}
      >
        <Animated.View style={front}>
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.word, { fontSize: size, lineHeight: size * 1.22 }]}
          >
            <Text style={{ color: articleColor[word.article] }}>{word.article}</Text> {word.es}
          </Text>
        </Animated.View>
        <Animated.View style={[styles.back, back]}>
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.english, { fontSize: Math.max(size * 0.64, 20) }]}
          >
            {word.en}
          </Text>
        </Animated.View>
      </Pressable>
      {turned && (
        <Animated.View entering={FadeIn.delay(140).duration(180)} style={styles.side}>
          <Pressable
            role="button"
            aria-label={`${sitsWell ? "Forgot" : "Knew"} ${word.article} ${word.es}`}
            onPress={() => {
              setTurned(false);
              onSit(level === 0 ? 1 : level === 1 ? 2 : 0);
            }}
            style={({ pressed }) => [styles.sit, pressed && { opacity: 0.7 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.sitName}>
              {sitsWell ? "Forgot it" : "Knew it"}
            </Text>
          </Pressable>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.heavy, letterSpacing: -0.8, color: colors.ink },
  back: {
    position: "absolute",
    top: 0,
    right: 104,
    bottom: 0,
    left: 0,
    justifyContent: "center",
  },
  english: { ...tight, fontFamily: fonts.bold, color: colors.muted },
  side: { position: "absolute", top: 0, right: 0, bottom: 0, justifyContent: "center" },
  sit: {
    minWidth: 92,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.ink,
  },
  sitName: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.white },
});
