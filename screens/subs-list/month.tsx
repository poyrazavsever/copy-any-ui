import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, isPaid, MONTH, type Sub, sumOf, TODAY, weekday } from "./data";
import { Mark } from "./mark";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
const DAYS = Array.from({ length: MONTH.days }, (_, i) => i + 1);

type Props = { subs: Sub[]; onOpen: (id: string) => void; onBack: () => void };

/** The month as a wall calendar: a coloured day is a day money leaves. */
export function Month({ subs, onOpen, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // What was paid before you cancelled stays in the month.
  const leaving = subs.filter((sub) => isPaid(sub) || !sub.cancelled);
  const coming = leaving.filter((sub) => !isPaid(sub)).sort((a, b) => a.day - b.day);
  const size = Math.min(width * 0.2, height * 0.11, 88);
  const cell = width / 7;
  const tall = Math.max(46, Math.min(cell, height * 0.068));

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: Math.max(insets.bottom, 16),
        }}
      >
        <View style={styles.head}>
          <View style={styles.titles}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.05}
              style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
            >
              {MONTH.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.under}>
              {coming.length === 0
                ? "Everything is paid"
                : `${euros(sumOf(coming))} of ${euros(sumOf(leaving))} to go`}
            </Text>
          </View>
          <IconButton icon={ArrowLeft} label="Back to all" onPress={onBack} />
        </View>

        <View style={styles.grid}>
          {LETTERS.map((letter, i) => (
            <Text
              key={letter + String(i)}
              aria-hidden
              allowFontScaling={false}
              style={[styles.letter, { width: cell }]}
            >
              {letter}
            </Text>
          ))}
          <View style={{ width: cell * MONTH.lead }} />
          {DAYS.map((day) => {
            const sub = leaving.find((one) => one.day === day);
            const box = { width: cell, height: tall };
            if (!sub)
              return (
                <View key={day} style={[styles.day, box, day === TODAY && styles.today]}>
                  <Text
                    allowFontScaling={false}
                    aria-label={day === TODAY ? `${day}, today` : String(day)}
                    style={[styles.number, day < TODAY && { color: colors.muted }]}
                  >
                    {day}
                  </Text>
                </View>
              );
            return (
              <Pressable
                key={day}
                role="button"
                aria-label={`${day} ${MONTH.name}, ${sub.name}, ${euros(sub.price)}`}
                onPress={() => onOpen(sub.id)}
                style={({ pressed }) => [
                  styles.day,
                  box,
                  { backgroundColor: sub.color },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Mark name={sub.mark} size={24} color={colors.night} ground={sub.color} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.list}>
          {coming.map((sub) => (
            <Pressable
              key={sub.id}
              role="button"
              onPress={() => onOpen(sub.id)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            >
              <View style={[styles.swatch, { backgroundColor: sub.color }]} />
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {sub.name}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.date}>
                {weekday(sub.day).slice(0, 3)} {sub.day}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                {euros(sub.price)}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  head: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 20 },
  titles: { flex: 1 },
  title: { ...tight, fontFamily: fonts.medium, letterSpacing: -3.5, color: colors.bone },
  under: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  grid: { flexDirection: "row", flexWrap: "wrap", marginTop: 26 },
  letter: {
    ...tight,
    paddingBottom: 10,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
  },
  day: { alignItems: "center", justifyContent: "center" },
  today: { borderWidth: 2, borderColor: colors.bone },
  number: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.bone,
  },
  list: { marginTop: 22, paddingHorizontal: 20 },
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  swatch: { width: 14, height: 14 },
  name: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 19, color: colors.bone },
  date: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
  price: {
    ...tight,
    minWidth: 66,
    textAlign: "right",
    fontFamily: fonts.medium,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.bone,
  },
});
