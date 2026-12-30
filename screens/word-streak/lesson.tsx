import * as Haptics from "expo-haptics";
import { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Easing, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Choice } from "./choice";
import { WORDS } from "./data";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { WordCard } from "./word-card";

type Props = {
  at: number;
  answer: string | null;
  onAnswer: (choice: string) => void;
  onNext: () => void;
  onStreak: () => void;
};

export function Lesson({ at, answer, onAnswer, onNext, onStreak }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const gone = useSharedValue(0);
  const leaving = useRef(false);
  const word = WORDS[at];
  const short = height < 640;

  const choose = (choice: string) => {
    const right = choice === word?.right;
    const kind = Haptics.NotificationFeedbackType;
    Haptics.notificationAsync(right ? kind.Success : kind.Error).catch(() => {});
    onAnswer(choice);
  };
  const swap = () => {
    leaving.current = false;
    onNext();
  };
  // The answered card flies off to the side, then the next one lifts off the deck.
  const next = () => {
    if (leaving.current) return;
    if (still) return swap();
    leaving.current = true;
    gone.set(
      withTiming(1, { duration: 260, easing: Easing.in(Easing.quad) }, (finished) => {
        if (finished) scheduleOnRN(swap);
      }),
    );
  };

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + (short ? 14 : 20) }]}
    >
      <View
        role="progressbar"
        aria-label="Today’s words"
        accessibilityValue={{ min: 0, max: WORDS.length, now: at }}
        style={styles.steps}
      >
        {WORDS.map(({ word: name }, index) => (
          <View
            key={name}
            style={[
              styles.step,
              (index < at || (index === at && answer !== null)) && styles.stepOn,
            ]}
          />
        ))}
      </View>

      {word ? (
        <>
          <View style={[styles.deck, { marginVertical: short ? 20 : 34 }]}>
            <WordCard
              key={word.word}
              word={word}
              height={Math.min(300, height * (short ? 0.24 : 0.32))}
              gone={gone}
              wrong={Boolean(answer) && answer !== word.right}
              last={at === WORDS.length - 1}
            />
          </View>
          <Text style={styles.ask}>What does it mean?</Text>
          <View role="group" aria-label={`What does ${word.word} mean?`} style={styles.choices}>
            {word.choices.map((choice) => (
              <Choice
                key={choice}
                label={choice}
                state={
                  answer === null
                    ? "open"
                    : choice === word.right
                      ? "right"
                      : choice === answer
                        ? "wrong"
                        : "rest"
                }
                short={short}
                onPress={() => choose(choice)}
              />
            ))}
          </View>
          <View style={styles.foot}>
            {answer === null ? (
              // An empty answer shows the right one and earns nothing.
              <Pressable
                role="button"
                onPress={() => onAnswer("")}
                style={({ pressed }) => [styles.skip, pressed && { opacity: 0.6 }]}
              >
                <Text maxFontSizeMultiplier={1.4} style={styles.skipWord}>
                  I don’t know
                </Text>
              </Pressable>
            ) : (
              <MainButton label={at === WORDS.length - 1 ? "Finish" : "Next word"} onPress={next} />
            )}
          </View>
        </>
      ) : (
        <View style={styles.end}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.endTitle}>
            Five words, done.
          </Text>
          <Text style={styles.endLine}>The next five are ready tomorrow morning.</Text>
          <MainButton label="See your streak" onPress={onStreak} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.sun },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 18 },
  steps: { flexDirection: "row", gap: 6 },
  step: { flex: 1, height: 6, backgroundColor: colors.sunLight, borderRadius: 3 },
  stepOn: { backgroundColor: colors.ink },
  deck: { flexGrow: 1, justifyContent: "center" },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  // As tall as the button that takes its place, so nothing jumps.
  foot: { minHeight: 56, marginTop: 14, justifyContent: "center" },
  ask: { ...tight, marginBottom: 12, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  skip: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 14,
  },
  skipWord: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  end: { flexGrow: 1, justifyContent: "flex-end", gap: 14 },
  endTitle: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 60,
    lineHeight: 64,
    letterSpacing: -2.4,
    color: colors.ink,
  },
  endLine: {
    ...tight,
    marginBottom: 14,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
  },
});
