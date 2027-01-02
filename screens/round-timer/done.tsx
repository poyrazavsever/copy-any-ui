import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, TODAY, type Workout } from "./data";
import { IconButton } from "./parts";
import { clockText, type Plan, stepsOf } from "./plan";
import { colors, fonts, phases, tight } from "./theme";

type DonePageProps = {
  week: Workout[];
  /** Seconds of the workout that has just ended, or null when you only came to look. */
  finished: number | null;
  onBack: () => void;
  onAgain: (plan: Plan) => void;
};

const sum = (list: Workout[]) => list.reduce((all, one) => all + one.seconds, 0);
const many = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** The week as towers: each is a workout, built from its own rounds. */
export function DonePage({ week, finished, onBack, onAgain }: DonePageProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [day, setDay] = useState(week[week.length - 1].day);
  const days = DAYS.map((name, index) => {
    const list = week.filter((one) => one.day === index);
    return { name, list, seconds: sum(list) };
  });
  const most = Math.max(...days.map((one) => one.seconds));
  const open = days[day];
  const { plan } = open.list[open.list.length - 1];
  const size = Math.min(width * 0.135, 58);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <View style={[styles.back, { paddingTop: insets.top + 4 }]}>
          <IconButton Icon={ArrowLeft} label="Back" color={colors.ink} onPress={onBack} />
        </View>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          {finished === null ? "Your week\nso far" : `Done in\n${clockText(finished)}`}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.total}>
          {many(week.length, "workout")} this week, {clockText(sum(week))} in all
        </Text>

        <View
          role="radiogroup"
          aria-label="Days"
          style={[styles.week, { paddingHorizontal: width < 350 ? 6 : 16 }]}
        >
          {days.map(({ name, list, seconds }, index) => {
            const on = index === day;
            return (
              <Pressable
                key={name}
                role="radio"
                aria-checked={on}
                aria-disabled={!seconds}
                aria-label={`${name}, ${seconds ? clockText(seconds) : "nothing"}`}
                disabled={!seconds}
                onPress={() => setDay(index)}
                style={({ pressed }) => [styles.day, pressed && { opacity: 0.7 }]}
              >
                <View style={styles.room}>
                  {seconds > 0 && (
                    <Text maxFontSizeMultiplier={1} style={styles.time}>
                      {clockText(seconds)}
                    </Text>
                  )}
                  <View style={{ height: `${(seconds / most) * 86}%` }}>
                    {list.map((one, at) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: workouts of a day are only added
                      <Tower key={at} workout={one} />
                    ))}
                  </View>
                </View>
                <View style={[styles.name, on && { backgroundColor: colors.ink }]}>
                  <Text
                    maxFontSizeMultiplier={1}
                    style={[styles.nameWord, on && { color: colors.white }]}
                  >
                    {name.slice(0, 3)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View aria-live="polite" style={styles.about}>
          <Text maxFontSizeMultiplier={1.3} style={styles.aboutDay}>
            {day === TODAY ? "Today" : open.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.aboutPlan}>
            {many(plan.sets, "set")} of {many(plan.rounds, "round")}, {plan.work} s work,{" "}
            {plan.rest} s rest
          </Text>
        </View>
      </ScrollView>
      <Pressable
        role="button"
        onPress={() => onAgain(plan)}
        style={({ pressed }) => [
          styles.again,
          { paddingBottom: insets.bottom },
          pressed && { backgroundColor: colors.teal },
        ]}
      >
        <View style={styles.againRow}>
          <Text maxFontSizeMultiplier={1.2} style={styles.againWord}>
            Set this one again
          </Text>
          <ArrowRight size={30} strokeWidth={2.5} color={colors.white} />
        </View>
      </Pressable>
    </View>
  );
}

/** From the floor up: work in coral, rest in teal. */
function Tower({ workout }: { workout: Workout }) {
  return (
    <View style={[styles.tower, { flex: workout.seconds }]}>
      {stepsOf(workout.plan)
        .filter((step) => step.kind !== "ready")
        .map((step) => (
          <View
            key={step.start}
            style={{ flex: step.length, backgroundColor: phases[step.kind].fill }}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.yellow },
  scroll: { flexGrow: 1, paddingBottom: 20 },
  back: { paddingHorizontal: 8 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.bold,
    letterSpacing: -1.5,
    color: colors.ink,
  },
  total: {
    ...tight,
    paddingHorizontal: 20,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  week: { flexGrow: 1, minHeight: 180, flexDirection: "row", marginTop: 20 },
  day: { flex: 1, minWidth: 44 },
  room: {
    flex: 1,
    justifyContent: "flex-end",
    marginHorizontal: 3,
    borderBottomWidth: 3,
    borderBottomColor: colors.ink,
  },
  tower: { flexDirection: "column-reverse" },
  time: {
    ...tight,
    marginBottom: 4,
    marginHorizontal: -4,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
    color: colors.ink,
  },
  name: {
    height: 32,
    marginHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  nameWord: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.ink },
  about: { paddingHorizontal: 20, marginTop: 20, gap: 2 },
  aboutDay: { ...tight, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: colors.ink },
  aboutPlan: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink },
  again: { backgroundColor: colors.ink },
  againRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  againWord: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.white,
  },
});
