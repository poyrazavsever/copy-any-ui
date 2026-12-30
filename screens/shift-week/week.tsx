import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, type DayId, hours, MINE, TEAM, TODAY } from "./data";
import { DayRow } from "./day-row";
import type { Asked } from "./index";
import { Face } from "./parts";
import { colors, fonts, tight } from "./theme";

const TOTAL = Object.values(MINE).reduce((sum, shift) => sum + shift.to - shift.from, 0);

type Props = { asked: Asked; onOffer: (day: DayId) => void };

export function Week({ asked, onOffer }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const today = DAYS.find((day) => day.date === TODAY);
  const here = TEAM.filter((person) => today && person.plan[today.id]);

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (height < 640 ? 10 : 18) },
        ]}
      >
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            Your week
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.total}>
            {TOTAL} h
          </Text>
        </View>
        <View style={styles.rows}>
          {DAYS.map((day) => (
            <DayRow
              key={day.id}
              day={day}
              shift={MINE[day.id]}
              when={day.date < TODAY ? "past" : day.date === TODAY ? "today" : "ahead"}
              asked={TEAM.find((person) => person.id === asked[day.id])}
              onPress={() => onOffer(day.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.team, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.teamTitle}>
          In the cafe today
        </Text>
        <View style={styles.people}>
          {here.map((person) => {
            const shift = today && person.plan[today.id];
            return (
              <View key={person.id} style={styles.person}>
                <Face person={person} size={height < 640 ? 44 : 60} ground={colors.marigold} />
                <View style={styles.personWords}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.name}>
                    {person.name}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.15}
                    aria-label={shift && hours(shift)}
                    style={styles.time}
                  >
                    {shift && `${shift.from} to ${shift.to}`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  scroll: { flex: 1, backgroundColor: colors.marigold },
  content: { flexGrow: 1, paddingHorizontal: 12, paddingBottom: 14 },
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  total: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 24,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  /** Tall phones spread the days out, short ones scroll. */
  rows: { flexGrow: 1, justifyContent: "space-evenly", gap: 4, paddingTop: 8 },
  team: { gap: 14, paddingHorizontal: 24, paddingTop: 18, backgroundColor: colors.black },
  teamTitle: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onBlack },
  people: { flexDirection: "row", gap: 10 },
  person: { flex: 1, gap: 8 },
  personWords: { gap: 1 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 20, color: colors.onBlack },
  time: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 19,
    color: colors.onBlackMuted,
  },
});
