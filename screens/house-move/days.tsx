import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { Easing, LinearTransition, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { aroundMove, daysLeft, fromToday, JOBS, type Job, longDate, shortDate } from "./data";
import { Road } from "./road";
import { colors, fonts, tight } from "./theme";

const slide = LinearTransition.duration(340).easing(Easing.ease);

type DaysProps = { done: string[]; onToggle: (id: string) => void };

/** The days left, the next job in yellow, the rest in the order they come. */
export function Days({ done, onToggle }: DaysProps) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const big = Math.min(width * 0.42, height * 0.2, 168);
  const open = JOBS.filter((job) => !done.includes(job.id));
  const ticked = JOBS.filter((job) => done.includes(job.id));

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 28 }}
    >
      <View role="heading" aria-label={`${daysLeft} days until ${longDate(0)}`} style={styles.head}>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.number, { fontSize: big, lineHeight: big * 0.92 }]}
        >
          {daysLeft}
        </Text>
        <View style={[styles.until, { paddingBottom: big * 0.13 }]}>
          <Text maxFontSizeMultiplier={1.2} style={styles.days}>
            days to go
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.date}>
            {longDate(0)}
          </Text>
        </View>
      </View>
      <Road />
      {[...open, ...ticked].map((job) => (
        <Animated.View key={job.id} layout={still ? undefined : slide}>
          <JobRow
            job={job}
            next={job.id === open[0]?.id}
            done={done.includes(job.id)}
            onToggle={() => onToggle(job.id)}
          />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

type JobRowProps = { job: Job; next: boolean; done: boolean; onToggle: () => void };

function JobRow({ job, next, done, onToggle }: JobRowProps) {
  const when = done ? aroundMove(job.day) : `${aroundMove(job.day)}, ${shortDate(job.day)}`;
  return (
    <Pressable
      role="checkbox"
      aria-checked={done}
      aria-label={`${job.what}. ${when}${next ? `. ${fromToday(job.day)}` : ""}`}
      onPress={onToggle}
      style={({ pressed }) => [styles.row, next && styles.next, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.words}>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[styles.what, next && styles.whatNext, done && styles.faded]}
        >
          {job.what}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={[styles.when, next && { color: colors.ink }]}>
          {next ? `${fromToday(job.day)}, ${shortDate(job.day)}` : when}
        </Text>
      </View>
      <View style={[styles.tick, next && styles.tickNext, done && styles.ticked]}>
        {done && <Check size={20} color={colors.white} strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "flex-end", gap: 12, paddingHorizontal: 24 },
  number: { ...tight, fontFamily: fonts.bold, color: colors.ink, letterSpacing: -6 },
  until: { flex: 1 },
  days: { ...tight, fontFamily: fonts.bold, fontSize: 28, color: colors.ink, letterSpacing: -0.5 },
  date: { ...tight, marginTop: 2, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  row: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  next: { backgroundColor: colors.yellow, paddingVertical: 22, marginBottom: 8 },
  words: { flex: 1 },
  what: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  whatNext: { fontSize: 26, lineHeight: 29, letterSpacing: -0.4 },
  faded: { fontFamily: fonts.body, color: colors.muted },
  when: { ...tight, marginTop: 3, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  tick: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  tickNext: { width: 44, height: 44, borderRadius: 10, backgroundColor: colors.white },
  ticked: { backgroundColor: colors.ink },
});
