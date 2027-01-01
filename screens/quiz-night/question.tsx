import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Answers } from "./answers";
import { type Question, type Team, TIME } from "./data";
import { Close } from "./parts";
import { colors, fonts, tight } from "./theme";
import { useClock } from "./use-clock";

type Props = {
  question: Question;
  team: Team;
  /** What the button says once the answer is out. */
  then: string;
  onPoint: () => void;
  onNext: () => void;
  onClose: () => void;
};

/** One question, four answers that fill the lower half, and a bar for the time. */
export function Ask({ question, team, then, onPoint, onNext, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [picked, setPicked] = useState<number | null>(null);
  const { left, bar } = useClock(TIME, picked !== null);
  const time = useAnimatedStyle(() => ({ transform: [{ scaleX: bar.get() }] }));
  // A short question may shout, a long one has to fit in four lines.
  const long = question.ask.length;
  const size = Math.min(width, height * 0.5) * (long < 36 ? 0.155 : long < 44 ? 0.132 : 0.112);

  const pick = (answer: number) => {
    setPicked(answer);
    if (answer === question.right) onPoint();
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + 4 }]}>
      <View style={styles.bar}>
        <Close label="Stop the game" onPress={onClose} />
        <View style={styles.track}>
          <Animated.View style={[styles.time, time]} />
        </View>
        <Text
          role="timer"
          aria-label={`${left} seconds left`}
          maxFontSizeMultiplier={1.1}
          style={styles.seconds}
        >
          {left}
        </Text>
      </View>
      <View style={styles.ask}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.question, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          {question.ask}
        </Text>
        <View style={styles.team}>
          <View style={[styles.dot, { backgroundColor: team.color }]} />
          <Text maxFontSizeMultiplier={1.2} style={styles.name}>
            {team.name}
          </Text>
        </View>
      </View>
      <Answers
        question={question}
        picked={picked}
        late={left === 0 && picked === null}
        then={then}
        onPick={pick}
        onNext={onNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.orange },
  bar: { flexDirection: "row", alignItems: "center", paddingLeft: 8, paddingRight: 20, gap: 6 },
  track: {
    flex: 1,
    height: 14,
    overflow: "hidden",
    borderRadius: 7,
    backgroundColor: colors.orangeDeep,
  },
  time: { flex: 1, borderRadius: 7, backgroundColor: colors.navy, transformOrigin: "left" },
  seconds: {
    ...tight,
    minWidth: 34,
    textAlign: "right",
    fontFamily: fonts.fat,
    fontSize: 22,
    fontVariant: ["tabular-nums"],
    color: colors.navy,
  },
  ask: { flex: 0.86, justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 12 },
  question: { ...tight, fontFamily: fonts.fat, letterSpacing: -1.2, color: colors.navy },
  team: { flexDirection: "row", alignItems: "center", gap: 9 },
  dot: { width: 20, height: 20, borderRadius: 10 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.navy },
});
