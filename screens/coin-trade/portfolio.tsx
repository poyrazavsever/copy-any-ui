import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ago,
  amount,
  COINS,
  type CoinId,
  type Held,
  HISTORY,
  IDS,
  money,
  type Range,
  worth,
} from "./data";
import { DotChart } from "./dot-chart";
import { BigButton, CoinSign } from "./parts";
import { colors, fonts, tight } from "./theme";

const RANGES: Range[] = ["Day", "Week", "Month"];
const SINCE = { Day: "today", Week: "this week", Month: "this month" };

type Props = { held: Held; cash: number; coin: CoinId; onTrade: (coin: CoinId) => void };

export function Portfolio({ held, cash, coin, onTrade }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [range, setRange] = useState<Range>("Day");
  const points = HISTORY[range];
  const last = points.length - 1;
  const [picked, setPicked] = useState(HISTORY.Day.length - 1);

  const total = IDS.reduce((sum, id) => sum + worth(id, held[id]), cash);
  const shown = total + (points[picked] ?? 0) * 100;
  const change = -(points[0] ?? 0) * 100;
  const size = Math.min(width * 0.152, height * 0.085, 64);
  const says =
    picked === last
      ? `${change < 0 ? "Down" : "Up"} ${money(change)} ${SINCE[range]}`
      : ago(range, picked);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: 12 }}>
        <View style={styles.side}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.total, { fontSize: size, lineHeight: size * 1.15 }]}
          >
            {money(shown)}
          </Text>
          <Text style={styles.says}>{says}</Text>
        </View>

        <View style={styles.chart}>
          <DotChart
            key={range}
            points={points}
            width={width - 32}
            height={Math.max(130, height * 0.23)}
            picked={picked}
            says={`${money(shown)}, ${ago(range, picked)}`}
            onPick={setPicked}
          />
        </View>

        <View role="tablist" style={styles.ranges}>
          {RANGES.map((name) => (
            <Pressable
              key={name}
              role="tab"
              aria-selected={name === range}
              onPress={() => {
                setRange(name);
                setPicked(HISTORY[name].length - 1);
              }}
              style={[styles.range, name === range && styles.rangeOn]}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.rangeWord, name === range && { color: colors.words }]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.side}>
          {IDS.map((id) => {
            const { name, day } = COINS[id];
            return (
              <Pressable
                key={id}
                role="button"
                aria-label={`Trade ${name}, you own ${money(worth(id, held[id]))}`}
                onPress={() => onTrade(id)}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
              >
                <CoinSign coin={id} size={42} />
                <View style={styles.words}>
                  <Text style={styles.name}>{name}</Text>
                  <Text style={styles.small}>{amount(held[id])}</Text>
                </View>
                <View style={styles.right}>
                  <Text style={styles.name}>{money(worth(id, held[id]))}</Text>
                  <Text style={[styles.small, { color: day < 0 ? colors.rose : colors.lime }]}>
                    {day < 0 ? "−" : "+"}
                    {Math.abs(day)}%
                  </Text>
                </View>
              </Pressable>
            );
          })}
          <View style={[styles.row, styles.cash]}>
            <Text style={[styles.name, styles.words]}>Cash</Text>
            <Text style={styles.name}>{money(cash)}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <BigButton word={`Trade ${COINS[coin].name}`} onPress={() => onTrade(coin)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.plum },
  side: { paddingHorizontal: 24 },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    letterSpacing: -2.2,
    color: colors.words,
  },
  says: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  chart: { marginTop: 18, marginHorizontal: 16 },
  ranges: { flexDirection: "row", gap: 4, marginTop: 14, marginBottom: 8, marginHorizontal: 16 },
  range: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  rangeOn: { backgroundColor: colors.plumRaised },
  rangeWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 66, paddingVertical: 8 },
  cash: { minHeight: 52, borderTopWidth: 1, borderTopColor: colors.plumRaised },
  words: { flex: 1 },
  right: { alignItems: "flex-end" },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 23,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  foot: { paddingTop: 10, paddingHorizontal: 16, backgroundColor: colors.plum },
});
