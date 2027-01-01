import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DAYS, KINDS, long, type Mine, PLACES, SESSIONS, type Session, used } from "./data";
import { Dots } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: number;
  mine: Mine;
  onDay: (day: number) => void;
  onOpen: (id: string) => void;
};

/** One day at a time: your own class first, then the rest by the hour. */
export function Week({ day, mine, onDay, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const today = SESSIONS.filter((one) => one.day === day);
  const yours = today.filter((one) => one.id in mine);
  const others = today.filter((one) => !(one.id in mine));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 14 }]}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.title, { fontSize: Math.min(width * 0.086, 38) }]}
      >
        {DAYS[day]?.name}
      </Text>

      <View role="tablist" style={styles.strip}>
        {DAYS.map((one, index) => {
          const on = index === day;
          const booked = SESSIONS.some((class_) => class_.day === index && class_.id in mine);
          return (
            <Pressable
              key={one.date}
              role="tab"
              aria-selected={on}
              aria-label={`${one.name} ${one.date}${booked ? ", you have a class" : ""}`}
              onPress={() => onDay(index)}
              style={[styles.day, on && styles.dayOn]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.letter, on && { color: colors.white }]}
              >
                {one.name.slice(0, 2)}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={[styles.date, booked && styles.booked]}>
                {one.date}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        key={day}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
      >
        {yours.map((one, index) => (
          <View key={one.id} style={index > 0 && styles.gap}>
            <Row session={one} mine={mine} onPress={() => onOpen(one.id)} />
          </View>
        ))}
        {others.map((one, index) => (
          <View key={one.id} style={index > 0 && styles.line}>
            <Row session={one} mine={mine} onPress={() => onOpen(one.id)} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

type RowProps = { session: Session; mine: Mine; onPress: () => void };

function Row({ session, mine, onPress }: RowProps) {
  const kind = KINDS[session.kind];
  const place = mine[session.id];
  const yours = place !== undefined;
  const filled = used(session, mine);
  const left = PLACES - filled;
  const note = place
    ? `Yours, place ${place}`
    : yours
      ? "On the wait list"
      : left > 0
        ? `${left} left`
        : "Full";

  return (
    <Pressable
      role="button"
      aria-label={`${clock(session.at)}, ${kind.name} with ${kind.teacher}, ${long(kind)} minutes. ${note}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, yours && styles.yours, pressed && { opacity: 0.7 }]}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.hour, yours && styles.dark]}>
        {clock(session.at)}
      </Text>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1} style={[styles.name, yours && styles.dark]}>
          {kind.name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={[styles.with, yours && styles.dark]}>
          {kind.teacher.split(" ")[0]}, {long(kind)} min
        </Text>
        <View style={styles.places}>
          <Dots
            filled={filled}
            ink={yours ? colors.night : left > 0 ? colors.mint : colors.muted}
          />
          <Text maxFontSizeMultiplier={1.15} style={[styles.left, yours && styles.dark]}>
            {note}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: { ...tight, paddingHorizontal: 20, fontFamily: fonts.display, color: colors.white },
  strip: {
    flexDirection: "row",
    marginTop: 14,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  day: { flex: 1, alignItems: "center", gap: 3, paddingVertical: 12 },
  dayOn: { marginBottom: -1, borderBottomWidth: 3, borderColor: colors.white },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  date: {
    ...tight,
    minWidth: 34,
    paddingVertical: 4,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 18,
    color: colors.white,
  },
  booked: { backgroundColor: colors.mint, color: colors.night },
  gap: { marginTop: 3 },
  line: { borderTopWidth: 1, borderColor: colors.line },
  row: { flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingVertical: 22 },
  yours: { paddingVertical: 24, backgroundColor: colors.mint },
  dark: { color: colors.night },
  hour: {
    ...tight,
    width: 60,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 28,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
  words: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    color: colors.white,
  },
  with: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  places: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 12,
    rowGap: 6,
    marginTop: 12,
  },
  left: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.white },
});
