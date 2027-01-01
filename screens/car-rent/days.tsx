import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Car, daysOf, hours, plural, type Span, say } from "./data";
import { Bar, Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Week } from "./week";

type Props = {
  car: Car;
  span: Span;
  onSpan: (span: Span) => void;
  onBook: () => void;
  onBack: () => void;
};

export function Days({ car, span, onSpan, onBook, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [free, setFree] = useState(0);
  const days = daysOf(span);
  const price = days * car.price;
  const title = Math.min(width * 0.2, height * 0.095, 80);

  // A few hours over a full day cost a whole one. Say so, and offer the way out of it.
  const over = hours(span) % 24;
  const shorter = { from: span.from, to: { day: span.to.day, hour: span.to.hour - over } };
  const tip = days > 1 && over > 0 && over <= 3 && shorter.to.hour >= 8;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4, paddingBottom: 10 }}
      >
        <Bar title={car.name} color={colors.ink} onBack={onBack} />
        <View style={styles.head}>
          <View role="heading" aria-live="polite" style={styles.sum}>
            <Text
              maxFontSizeMultiplier={1.05}
              style={[styles.price, { fontSize: title, lineHeight: title * 1.08 }]}
            >
              €{price}
            </Text>
            <Text maxFontSizeMultiplier={1.05} style={styles.for}>
              for {plural(days, "day")}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.2} style={styles.when}>
            {say(span.from)}
            {"\n"}to {say(span.to)}
          </Text>
        </View>
        <View
          style={styles.week}
          onLayout={(event) => setFree(Math.round(event.nativeEvent.layout.height))}
        >
          <Week width={width - 40} height={Math.max(310, free)} span={span} onSpan={onSpan} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {/* The place stays, so nothing jumps while you drag. */}
        <View style={styles.tipRoom}>
          {tip && (
            <Pressable
              role="button"
              onPress={() => onSpan(shorter)}
              style={({ pressed }) => [styles.tip, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={styles.tipWord}>
                Back by {shorter.to.hour}:00 saves €{car.price}
              </Text>
            </Pressable>
          )}
        </View>
        <Button word="Take it" onPress={onBook} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  head: { paddingHorizontal: 20 },
  price: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  sum: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  for: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.ink },
  when: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  week: { flex: 1, minHeight: 310, marginTop: 16, marginHorizontal: 20 },
  foot: { paddingHorizontal: 20, backgroundColor: colors.white },
  tipRoom: { minHeight: 48, justifyContent: "center" },
  tip: { minHeight: 44, justifyContent: "center" },
  tipWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    textDecorationLine: "underline",
    color: colors.petrol,
  },
});
