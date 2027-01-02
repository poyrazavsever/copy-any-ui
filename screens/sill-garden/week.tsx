import { ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { date, JOBS, type Job, weekday } from "./data";
import type { Mark } from "./index";
import { JobRow } from "./job";
import { colors, fonts, tight } from "./theme";

type Props = {
  watered: string[];
  marks: Record<string, Mark | undefined>;
  onWater: (id: string, wet: boolean) => void;
  onMark: (id: string, mark?: Mark) => void;
};

const plural = (count: number) => `${count} ${count === 1 ? "job" : "jobs"}`;

/** Seven days from today. One day is open at a time and shows its jobs. */
export function WeekPage({ watered, marks, onWater, onMark }: Props) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(0);

  /** Watering today is one job in two places: here and on the sill. */
  const markOf = (job: Job): Mark | undefined =>
    job.water && job.day === 0 && watered.includes(job.plant) ? "done" : marks[job.id];
  const mark = (job: Job, to?: Mark) => {
    if (job.water && job.day === 0) onWater(job.plant, to === "done");
    if (to !== "done") onMark(job.id, to);
    else if (!job.water) onMark(job.id, to);
  };
  const todo = JOBS.filter((job) => !markOf(job));
  const today = todo.filter((job) => job.day === 0).length;

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 16 }}
      showsVerticalScrollIndicator={false}
    >
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        Next seven days
      </Text>
      <Text aria-live="polite" style={styles.count}>
        {today ? `${plural(today)} today` : "Done for today"}, {todo.length - today} later
      </Text>
      {Array.from({ length: 7 }, (_, day) => day).map((day) => {
        const jobs = JOBS.filter((job) => job.day === day);
        const left = jobs.filter((job) => !markOf(job));
        const isOpen = open === day && jobs.length > 0;
        const name = day === 0 ? "Today" : weekday(day);
        const sum = !jobs.length
          ? "Nothing to do"
          : left.length === 1
            ? left[0]?.title
            : left.length
              ? plural(left.length)
              : "Nothing left";
        return (
          <View key={day} style={[styles.day, isOpen && styles.dayOpen]}>
            <Pressable
              role="button"
              aria-label={`${name}, ${date(day)}, ${sum}`}
              aria-expanded={isOpen}
              aria-disabled={!jobs.length}
              disabled={!jobs.length}
              onPress={() => setOpen(isOpen ? -1 : day)}
              style={({ pressed }) => [styles.top, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                {name}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.sum}>
                {isOpen ? date(day) : sum}
              </Text>
              <View style={[styles.arrow, isOpen && styles.up]}>
                {jobs.length > 0 && <ChevronDown size={20} strokeWidth={2.2} color={colors.ink} />}
              </View>
            </Pressable>
            {isOpen && (
              <Animated.View entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}>
                {jobs.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    mark={markOf(job)}
                    watered={watered}
                    onMark={(to) => mark(job, to)}
                  />
                ))}
              </Animated.View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  count: {
    ...tight,
    paddingHorizontal: 24,
    marginTop: 4,
    marginBottom: 18,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  day: { paddingHorizontal: 24, borderTopWidth: 1, borderTopColor: colors.line },
  dayOpen: { paddingBottom: 10, backgroundColor: colors.sky, borderTopColor: colors.sky },
  top: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 10 },
  name: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 19, color: colors.ink },
  sum: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  arrow: { width: 20, height: 20 },
  up: { transform: [{ rotate: "180deg" }] },
});
