import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HABITS, type Habit, type Mood, type Night, nights } from "./data";
import { colors, fonts, tight } from "./theme";
import { Weeks } from "./weeks";

type Props = { mood: Mood; without: Habit[]; onWithout: (without: Habit[]) => void };

const restedOf = (list: Night[]) => list.filter((night) => night.rested).length;

/** Switching a habit on leaves out the nights that had the opposite; the headline counts the rest. */
export function HabitsPage({ mood, without, onWithout }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(42, width * 0.1, height * 0.056);
  const all = nights(mood);
  const fits = (night: Night) => !night.had.some((habit) => without.includes(habit));
  const kept = all.filter(fits);
  const others = all.filter((night) => !fits(night));

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 16 }]}
    >
      <View aria-live="polite" style={styles.top}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.16 }]}
        >
          You woke <Text style={{ color: colors.moon }}>rested</Text> after {restedOf(kept)} of{" "}
          {kept.length} nights
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.other}>
          {others.length
            ? `Of the other ${others.length}, you woke rested after ${restedOf(others)}.`
            : "Switch on a habit to compare your nights."}
        </Text>
      </View>

      <Weeks nights={all} fits={fits} />

      <View>
        {HABITS.map(({ id, word }) => {
          const on = without.includes(id);
          return (
            <Row
              key={id}
              word={word}
              on={on}
              onPress={() => onWithout(on ? without.filter((one) => one !== id) : [...without, id])}
            />
          );
        })}
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.note}>
        Two weeks is a short time. These things went together; one may not cause the other.
      </Text>
    </ScrollView>
  );
}

function Row({ word, on, onPress }: { word: string; on: boolean; onPress: () => void }) {
  const still = useReducedMotion();
  const ease = { transitionDuration: still ? 0 : 200 } as const;
  return (
    <Pressable
      role="switch"
      aria-checked={on}
      aria-label={word}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {word}
      </Text>
      <Animated.View
        style={[
          styles.track,
          { backgroundColor: on ? colors.pale : colors.night, ...ease },
          { borderColor: on ? colors.pale : colors.paleSoft },
          { transitionProperty: ["backgroundColor", "borderColor"] },
        ]}
      >
        <Animated.View
          style={[
            styles.knob,
            { backgroundColor: on ? colors.ink : colors.paleSoft, ...ease },
            { transform: [{ translateX: on ? 22 : 0 }] },
            { transitionProperty: ["backgroundColor", "transform"] },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 8 },
  top: { gap: 8 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -0.8, color: colors.pale },
  other: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.paleSoft },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 12 },
  word: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.pale,
  },
  track: { width: 56, height: 34, padding: 4, borderWidth: 2, borderRadius: 17 },
  knob: { width: 22, height: 22, borderRadius: 11 },
  note: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.paleSoft,
  },
});
