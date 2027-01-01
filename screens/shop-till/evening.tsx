import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, GOODS, type Sale, SHOP, sum, takings } from "./data";
import { Button, Head } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  sales: Sale[];
  closed: boolean;
  onClose: () => void;
  onBack: () => void;
};

const HOURS = Array.from({ length: 11 }, (_, i) => 7 + i);

/** The day is over: takings by hour, what went best, and whether the drawer is right. */
export function Evening({ sales, closed, onClose, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const all = takings(sales);
  const byHour = HOURS.map((hour) => takings(sales.filter((sale) => sale.hour === hour)));
  const most = Math.max(...byHour);
  const best = GOODS.map((good) => ({
    ...good,
    many: sum(sales.map((sale) => sale.basket[good.id] ?? 0)),
  }))
    .sort((a, b) => b.many - a.many)
    .slice(0, 3);
  const should = SHOP.float + takings(sales.filter((sale) => sale.cash));
  // The sample drawer is two euros short. Kept as typed, so a half written "12." stays.
  const [typed, setTyped] = useState(((should - 200) / 100).toFixed(2));
  const off = Math.round((Number.parseFloat(typed) || 0) * 100) - should;
  const big = Math.min(72, width * 0.18, height * 0.1);
  const chart = Math.min(170, height * 0.19);

  return (
    <View style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 2, paddingBottom: 16 }}
      >
        <Head title={SHOP.day} light onBack={onBack} />
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.sum, { fontSize: big, lineHeight: big * 1.12 }]}
        >
          {euros(all)}
        </Text>
        <View
          role="img"
          aria-label={`Takings by hour, most at ${HOURS[byHour.indexOf(most)]}, ${euros(most)}`}
          style={styles.chart}
        >
          {byHour.map((cents, index) => (
            <View key={HOURS[index]} style={styles.hour}>
              <View
                style={[
                  styles.bar,
                  { height: Math.max(3, (cents / most) * chart) },
                  cents === most && { backgroundColor: colors.bright },
                ]}
              />
              <Text maxFontSizeMultiplier={1} style={styles.label}>
                {HOURS[index]}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.best}>
          {best.map((good) => (
            <View key={good.id} style={styles.good}>
              <Image
                source={good.picture}
                alt=""
                contentFit="contain"
                style={{ width: "100%", height: Math.min(92, height * 0.11) }}
              />
              <Text maxFontSizeMultiplier={1} style={styles.many}>
                {good.many}
              </Text>
              <Text maxFontSizeMultiplier={1} style={styles.name}>
                {good.name}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.drawer}>
          <View style={styles.row}>
            <Text maxFontSizeMultiplier={1.15} style={styles.line}>
              In the drawer should be
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.should}>
              {euros(should)}
            </Text>
          </View>
          <View style={[styles.row, styles.counted]}>
            <Text maxFontSizeMultiplier={1.15} style={[styles.should, { color: colors.ink }]}>
              You counted
            </Text>
            <View style={styles.field}>
              <Text aria-hidden maxFontSizeMultiplier={1} style={styles.typed}>
                €
              </Text>
              <TextInput
                aria-label="Cash you counted, in euros"
                value={typed}
                editable={!closed}
                onChangeText={(text) =>
                  setTyped(
                    text
                      .replace(",", ".")
                      .replace(/[^0-9.]/g, "")
                      .slice(0, 7),
                  )
                }
                selectTextOnFocus
                inputMode="decimal"
                maxFontSizeMultiplier={1}
                selectionColor={colors.pink}
                style={[styles.typed, styles.input]}
              />
            </View>
          </View>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.verdict, off !== 0 && { color: colors.gold }]}
          >
            {off === 0
              ? "The drawer is right."
              : `${euros(Math.abs(off))} ${off < 0 ? "too little" : "too much"}`}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word={closed ? "Day closed" : "Close the day"} off={closed} onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.green },
  sum: {
    ...tight,
    paddingHorizontal: 18,
    fontFamily: fonts.heavy,
    letterSpacing: -3.2,
    color: colors.white,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5,
    paddingTop: 18,
    paddingHorizontal: 20,
  },
  hour: { flex: 1, alignItems: "center", gap: 6 },
  bar: { width: "100%", backgroundColor: colors.onGreen, borderRadius: 4 },
  label: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.onGreen },
  best: { flexDirection: "row", gap: 12, paddingTop: 22, paddingHorizontal: 20 },
  good: { flex: 1 },
  many: { ...tight, paddingTop: 6, fontFamily: fonts.heavy, fontSize: 28, color: colors.white },
  name: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.onGreen },
  drawer: { paddingTop: 20, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  line: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.onGreen },
  should: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
  counted: { marginTop: 12, paddingLeft: 16, backgroundColor: colors.white, borderRadius: 10 },
  field: { flexDirection: "row", alignItems: "center", paddingRight: 16 },
  typed: { ...tight, fontFamily: fonts.heavy, fontSize: 24, color: colors.ink },
  input: { width: 92, height: 58, padding: 0, textAlign: "right" },
  verdict: {
    ...tight,
    paddingTop: 12,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.white,
  },
  foot: { paddingTop: 8, paddingHorizontal: 16 },
});
