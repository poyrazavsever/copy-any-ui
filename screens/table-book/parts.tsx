import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MOST, peopleWords } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; quiet?: boolean; onPress: () => void };

export function Foot({ word, quiet, onPress }: ButtonProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <Pressable
        role="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          quiet && { backgroundColor: colors.raised },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text maxFontSizeMultiplier={1.3} style={[styles.word, quiet && { color: colors.cream }]}>
          {word}
        </Text>
      </Pressable>
    </View>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
    >
      <ArrowLeft size={22} strokeWidth={2.2} color={colors.cream} />
    </Pressable>
  );
}

type PeopleProps = { people: number; onPeople: (people: number) => void };

export function People({ people, onPeople }: PeopleProps) {
  return (
    <View style={styles.people}>
      <Pressable
        role="button"
        aria-label="One less"
        aria-disabled={people === 1}
        disabled={people === 1}
        onPress={() => onPeople(people - 1)}
        style={({ pressed }) => [styles.step, (pressed || people === 1) && { opacity: 0.4 }]}
      >
        <Minus size={20} strokeWidth={2.4} color={colors.cream} />
      </Pressable>
      <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.count}>
        {peopleWords(people)}
      </Text>
      <Pressable
        role="button"
        aria-label="One more"
        aria-disabled={people === MOST}
        disabled={people === MOST}
        onPress={() => onPeople(people + 1)}
        style={({ pressed }) => [styles.step, (pressed || people === MOST) && { opacity: 0.4 }]}
      >
        <Plus size={20} strokeWidth={2.4} color={colors.cream} />
      </Pressable>
    </View>
  );
}

type TimesProps = {
  times: string[];
  /** Without a picked time these are plain buttons that take you further. */
  picked?: string;
  place: string;
  onPick: (time: string) => void;
};

export function Times({ times, picked, place, onPick }: TimesProps) {
  return (
    <View
      role={picked ? "radiogroup" : undefined}
      aria-label={`Free tonight at ${place}`}
      style={styles.times}
    >
      {times.map((time) => {
        const on = time === picked;
        return (
          <Pressable
            key={time}
            role={picked ? "radio" : "button"}
            aria-checked={picked ? on : undefined}
            aria-label={picked ? time : `${place} at ${time}`}
            onPress={() => onPick(time)}
            style={({ pressed }) => [
              styles.time,
              on && { backgroundColor: colors.cream },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.timeWord, on && { color: colors.night }]}
            >
              {time}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { paddingHorizontal: 20, paddingTop: 12 },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.amber,
    borderRadius: 12,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.night },
  back: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.room,
    borderRadius: 12,
  },
  people: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: colors.room,
    borderRadius: 12,
  },
  step: { width: 46, height: 46, alignItems: "center", justifyContent: "center" },
  count: {
    ...tight,
    minWidth: 76,
    fontFamily: fonts.strong,
    fontSize: 16,
    textAlign: "center",
    color: colors.cream,
  },
  times: { flexDirection: "row", gap: 8 },
  time: {
    minWidth: 70,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: colors.raised,
    borderRadius: 12,
  },
  timeWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
});
