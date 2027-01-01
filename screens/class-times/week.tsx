import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLOSES, clock, DAYS, OPENS, SUBJECTS, type SubjectId, TODAY, WEEK } from "./data";
import { colors, fonts, tight } from "./theme";

const TIMES = ["once", "twice", "three times", "four times", "five times"];
const GAP = 3;

type Props = {
  subject: SubjectId;
  onSubject: (subject: SubjectId) => void;
  onDay: (day: number) => void;
};

/** Five thin days side by side. Touch a lesson and every time you have it lights up. */
export function Week({ subject, onSubject, onDay }: Props) {
  const insets = useSafeAreaInsets();
  const [room, setRoom] = useState(470);
  const perMinute = Math.max((room - 12) / (CLOSES - OPENS), 0.98);
  const mine = WEEK.map((day) => day.find((one) => one.subject === subject));
  const count = mine.filter(Boolean).length;

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View aria-live="polite" style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          {SUBJECTS[subject].name}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.line}>
          {`${TIMES[count - 1]} a week, ${SUBJECTS[subject].room}`.replace(/^./, (letter) =>
            letter.toUpperCase(),
          )}
        </Text>
      </View>
      <View style={styles.columns}>
        {DAYS.map((name, day) => (
          <Pressable
            key={name}
            role="button"
            aria-label={`Open ${name}`}
            onPress={() => onDay(day)}
            style={({ pressed }) => [styles.day, pressed && { opacity: 0.6 }]}
          >
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.dayName, day === TODAY && styles.today]}
            >
              {name.slice(0, 3)}
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.time}>
              {mine[day] ? clock(mine[day].from) : " "}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.columns, { height: (CLOSES - OPENS) * perMinute + 12 }]}>
          {WEEK.map((lessons, day) => (
            <View key={DAYS[day]} style={styles.column}>
              {lessons.map((one) => {
                const on = one.subject === subject;
                return (
                  <Pressable
                    key={one.from}
                    role="button"
                    aria-pressed={on}
                    aria-label={`${SUBJECTS[one.subject].name}, ${DAYS[day]} at ${clock(one.from)}`}
                    onPress={() => onSubject(one.subject)}
                    style={({ pressed }) => [
                      styles.lesson,
                      {
                        top: (one.from - OPENS) * perMinute,
                        height: (one.to - one.from) * perMinute - GAP,
                      },
                      on && { backgroundColor: colors.tangerine },
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      maxFontSizeMultiplier={1}
                      style={[styles.name, on && styles.nameOn]}
                    >
                      {SUBJECTS[one.subject].short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { paddingHorizontal: 18, paddingBottom: 14 },
  title: {
    ...tight,
    fontFamily: fonts.head,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  line: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  columns: { flexDirection: "row", gap: 4, paddingHorizontal: 18 },
  day: { flex: 1, minHeight: 56, paddingTop: 6 },
  dayName: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  today: { fontFamily: fonts.head, color: colors.ink, textDecorationLine: "underline" },
  time: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  column: { flex: 1 },
  lesson: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 4,
    paddingTop: 7,
    borderRadius: 3,
    backgroundColor: colors.ink,
  },
  name: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: -0.2,
    color: colors.chalk,
  },
  nameOn: { fontFamily: fonts.strong, color: colors.ink },
});
