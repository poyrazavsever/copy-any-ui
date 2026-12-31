import { Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bar } from "./bar";
import { clock, isFor, nameOf, PEOPLE, type PersonId, type Plan, WEEK, whoLine } from "./data";
import { IconButton, PersonButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  plans: Plan[];
  person?: PersonId;
  onPerson: (person?: PersonId) => void;
  onDay: (day: number) => void;
  onNew: () => void;
};

export function Week({ plans, person, onPerson, onDay, onNew }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const first = WEEK.days[0]?.day;
  const last = WEEK.days[WEEK.days.length - 1]?.day;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 12 }}>
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {`${first} to ${last} ${WEEK.month}`}
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.whose}>
            {person ? `Only ${nameOf(person)}` : "Everybody"}
          </Text>
        </View>
        {WEEK.days.map(({ day, name }) => {
          const mine = plans.filter((plan) => plan.day === day);
          const seen = mine.filter((plan) => isFor(plan, person));
          const said = seen.map((plan) => `${plan.title} at ${clock(plan.from)}, ${whoLine(plan)}`);
          return (
            <Pressable
              key={day}
              role="button"
              aria-label={`${name} ${day}. ${said.join(". ") || "Nothing planned"}`}
              onPress={() => onDay(day)}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.sand }]}
            >
              <View style={[styles.date, day === WEEK.today && { backgroundColor: colors.ink }]}>
                <Text
                  maxFontSizeMultiplier={1.05}
                  style={[styles.number, day === WEEK.today && { color: colors.onInk }]}
                >
                  {day}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.05}
                  style={[styles.short, day === WEEK.today && { color: colors.onInk }]}
                >
                  {name.slice(0, 3)}
                </Text>
              </View>
              <View style={styles.bars}>
                {mine.map((plan) => (
                  <Bar
                    key={plan.id}
                    plan={plan}
                    shown={isFor(plan, person)}
                    shift={width < 350 ? 0.04 : width < 380 ? 0.18 : 0.26}
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View role="group" aria-label="Show only one person" style={styles.people}>
          {PEOPLE.map((one) => (
            <PersonButton
              key={one.id}
              person={one}
              on={!person || person === one.id}
              checked={person === one.id}
              onPress={() => onPerson(person === one.id ? undefined : one.id)}
            />
          ))}
        </View>
        <IconButton icon={Plus} label="New plan" dark onPress={onNew} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  head: { marginBottom: 8, paddingHorizontal: 20 },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 42,
    lineHeight: 48,
    letterSpacing: -1.8,
    color: colors.ink,
  },
  whose: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  row: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 3,
  },
  date: { width: 58, alignItems: "center", paddingVertical: 6, borderRadius: 8 },
  number: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 33,
    lineHeight: 34,
    letterSpacing: -1.5,
    color: colors.ink,
  },
  short: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  bars: { flex: 1 },
  foot: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  people: { flexDirection: "row", gap: 6 },
});
