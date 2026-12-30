import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Category, MONTH, money, of, perDay, sum, weekday } from "./data";
import { DotMonth, dotsFor } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { category: Category; next: Category; onNext: () => void; onBack: () => void };

export function CategoryPage({ category, next, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { name, ground, words } = category;
  const payments = of(category.id);
  const days = perDay(payments);
  const size = Math.min(width * 0.16, height * 0.085, 66);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        {/* Keeps the colour when the page is pulled down. */}
        <View style={[styles.above, { backgroundColor: ground }]} />
        <View style={[styles.top, { paddingTop: insets.top + 6, backgroundColor: ground }]}>
          <View style={styles.bar}>
            <Pressable
              role="button"
              aria-label="Back"
              onPress={onBack}
              style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
            >
              <ArrowLeft size={24} color={words} />
            </Pressable>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.3}
              style={[styles.name, { color: words }]}
            >
              {name}
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.total, { color: words, fontSize: size, lineHeight: size * 1.15 }]}
          >
            {money(sum(payments))}
          </Text>
          <Text style={[styles.note, { color: words }]}>
            {payments.length} payments in {MONTH.name}
          </Text>
          <View aria-hidden style={styles.dots}>
            <DotMonth
              days={days}
              width={width - 40}
              rows={Math.max(...days.map(dotsFor))}
              color={words}
            />
          </View>
        </View>

        <View style={styles.list}>
          {[...payments].reverse().map((payment, index) => (
            <View
              key={`${payment.day} ${payment.name}`}
              style={[styles.row, index > 0 && styles.divided]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.day}>
                {payment.day}
              </Text>
              <View style={styles.words}>
                <Text style={styles.what}>{payment.name}</Text>
                <Text style={styles.weekday}>{weekday(payment.day)}</Text>
              </View>
              <Text style={styles.what}>{money(payment.cents)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          role="button"
          aria-label={`Next, ${next.name}`}
          onPress={onNext}
          style={({ pressed }) => [styles.next, pressed && { opacity: 0.7 }]}
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.nextWord}>
            {next.name}
          </Text>
          <ArrowRight size={24} color={colors.navy} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  above: { position: "absolute", top: -600, right: 0, left: 0, height: 600 },
  top: { paddingHorizontal: 20, paddingBottom: 24 },
  bar: { flexDirection: "row", alignItems: "center", gap: 6, marginLeft: -10 },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 20 },
  total: { ...tight, marginTop: 14, fontFamily: fonts.bold, letterSpacing: -2.4 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  dots: { marginTop: 22 },
  list: { paddingTop: 8, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 72, paddingVertical: 12 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  day: {
    ...tight,
    minWidth: 44,
    fontFamily: fonts.bold,
    fontSize: 26,
    letterSpacing: -0.8,
    color: colors.navy,
  },
  words: { flex: 1 },
  what: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 23,

    color: colors.navy,
  },
  weekday: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  foot: { paddingTop: 10, paddingHorizontal: 20, backgroundColor: colors.white },
  next: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    backgroundColor: colors.sky,
    borderRadius: 26,
  },
  nextWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.navy },
});
