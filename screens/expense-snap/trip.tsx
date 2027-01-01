import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, type Receipt, sum, TRIP } from "./data";
import { Button } from "./parts";
import { DayThread, SHORT } from "./slip";
import { colors, fonts, tight } from "./theme";

type Props = {
  receipts: Receipt[];
  fresh: number;
  onOpen: (receipt: Receipt) => void;
  onSnap: () => void;
  onSend: () => void;
};

/** The days as a line; every receipt hangs on its day, as long as it was dear. */
export function Trip({ receipts, fresh, onOpen, onSnap, onSend }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const foot = Math.max(insets.bottom, 14);
  const big = Math.min(width * 0.15, height * 0.085, 62);
  const days = TRIP.days.map((_, day) => receipts.filter((one) => one.day === day));

  const missing = receipts.filter((one) => one.missing).length;

  // The dearest day reaches just above the buttons; the others follow the same measure.
  const room = height - insets.top - foot - big * 1.15 - 214;
  const stretch = Math.max(
    0.3,
    Math.min(
      ...days.map(
        (day) =>
          (room - day.length * (SHORT + 18)) / Math.max(1, sum(day.map((r) => r.cents)) / 100),
      ),
      2,
    ),
  );

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 16 }}>
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {TRIP.title}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.dates}>
            {missing ? `${TRIP.dates}, ${missing} receipt missing` : TRIP.dates}
          </Text>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.sum, { fontSize: big, lineHeight: big * 1.15 }]}
          >
            {euros(sum(receipts.map((one) => one.cents)))}
          </Text>
        </View>
        <View style={styles.week}>
          {TRIP.days.map((day) => (
            <View key={day.date} style={styles.date}>
              <Text maxFontSizeMultiplier={1.1} style={styles.number}>
                {day.date}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.short}>
                {day.short}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.line} />
        <View style={styles.days}>
          {days.map((day, index) => (
            <DayThread
              key={TRIP.days[index]?.date}
              receipts={day}
              stretch={stretch}
              fresh={fresh}
              onOpen={onOpen}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: foot }]}>
        <Button word="Snap a receipt" look="yellow" onPress={onSnap} />
        <Button word="Send" look="line" onPress={onSend} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.violet },
  head: { paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 25, color: colors.white },
  dates: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.onViolet },
  sum: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.medium,
    letterSpacing: -2,
    color: colors.white,
  },
  week: { flexDirection: "row", gap: 8, paddingTop: 22, paddingBottom: 10, paddingHorizontal: 20 },
  date: { flex: 1, flexDirection: "row", alignItems: "baseline", justifyContent: "center", gap: 5 },
  number: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.white },
  short: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.onViolet },
  line: { height: 2, backgroundColor: colors.white },
  days: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 20 },
  foot: { flexDirection: "row", gap: 10, paddingTop: 10, paddingHorizontal: 20 },
});
