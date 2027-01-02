import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  countFor,
  type Half,
  type Marks,
  PEOPLE,
  type PersonId,
  readDate,
  TODAY,
  WEEK,
} from "./data";
import { colors, fonts, tight } from "./theme";

const HALVES: Half[] = ["morning", "evening"];
const TINT: Record<Half, string> = { morning: colors.coral, evening: colors.ink };

type WeekProps = { marks: Marks; onMark: (id: PersonId, half: Half, day: number) => void };

/** Seven days, three people, two halves: morning on the left, evening on the right. */
export function WeekPage({ marks, onMark }: WeekProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const narrow = width < 360;
  const edge = narrow ? 12 : 20;
  const free = height - insets.top - insets.bottom - 250;
  const row = Math.min(Math.max(free / 7, 50), 68);
  const dayWide = { width: narrow ? 32 : 46 };
  const all = PEOPLE.reduce((sum, { id }) => sum + countFor(marks, id), 0);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 16 }}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.15}
        style={[styles.title, { paddingHorizontal: edge, fontSize: narrow ? 30 : 36 }]}
      >
        {all} times this week
      </Text>
      <View style={[styles.key, { paddingHorizontal: edge }]}>
        {HALVES.map((half) => (
          <View key={half} style={styles.keyPart}>
            <View style={[styles.keyMark, styles[half], { backgroundColor: TINT[half] }]} />
            <Text maxFontSizeMultiplier={1.3} style={styles.keyWord}>
              {half === "morning" ? "Morning" : "Evening"}
            </Text>
          </View>
        ))}
      </View>

      <View style={[styles.row, styles.people, { paddingHorizontal: edge }]}>
        <View style={dayWide} />
        {PEOPLE.map(({ id, name }) => (
          <View key={id} style={styles.person}>
            <Text maxFontSizeMultiplier={1.15} style={styles.name}>
              {name}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.count}>
              {countFor(marks, id)} times
            </Text>
          </View>
        ))}
      </View>

      {WEEK.map((date, day) => {
        const { weekday } = readDate(date);
        const today = day === TODAY;
        return (
          <View
            key={date}
            style={[
              styles.row,
              { minHeight: row, paddingHorizontal: edge },
              today && { backgroundColor: colors.seaPale },
            ]}
          >
            <Text
              aria-label={today ? `${weekday}, today` : weekday}
              maxFontSizeMultiplier={1.1}
              style={[styles.day, dayWide, narrow && styles.dayNarrow, today && styles.today]}
            >
              {weekday.slice(0, 3)}
            </Text>
            {PEOPLE.map(({ id, name }) => (
              <View key={id} style={styles.pair}>
                {HALVES.map((half) => {
                  const on = marks[id][half][day];
                  return (
                    <Pressable
                      key={half}
                      role="checkbox"
                      aria-checked={on}
                      aria-label={`${name}, ${weekday} ${half}`}
                      aria-disabled={day > TODAY}
                      disabled={day > TODAY}
                      onPress={() => onMark(id, half, day)}
                      style={({ pressed }) => [
                        styles.touch,
                        styles[`${half}Touch`],
                        { minHeight: row },
                        pressed && { opacity: 0.6 },
                      ]}
                    >
                      <View
                        style={[
                          styles.mark,
                          styles[half],
                          today && { backgroundColor: colors.white },
                          day > TODAY && styles.ahead,
                          on && { backgroundColor: TINT[half] },
                        ]}
                      />
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { ...tight, fontFamily: fonts.bold, color: colors.ink, letterSpacing: -0.6 },
  key: { flexDirection: "row", gap: 20, marginTop: 8 },
  keyPart: { flexDirection: "row", alignItems: "center", gap: 8 },
  keyMark: { width: 15, height: 20 },
  keyWord: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  row: { flexDirection: "row", alignItems: "center" },
  people: { marginTop: 22, marginBottom: 8 },
  person: { flex: 1, alignItems: "center" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.ink },
  count: { ...tight, marginTop: 1, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  day: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  dayNarrow: { fontSize: 13.5 },
  today: { fontFamily: fonts.bold, color: colors.ink },
  pair: { flex: 1, flexDirection: "row" },
  touch: { flex: 1, justifyContent: "center" },
  morningTouch: { alignItems: "flex-end", paddingRight: 1.5 },
  eveningTouch: { alignItems: "flex-start", paddingLeft: 1.5 },
  mark: { width: 36, height: 38, backgroundColor: colors.open },
  ahead: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.open },
  morning: { borderTopLeftRadius: 19, borderBottomLeftRadius: 19 },
  evening: { borderTopRightRadius: 19, borderBottomRightRadius: 19 },
});
