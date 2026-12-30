import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Company, change, moment, money, RANGES, type Range, worth } from "./data";
import { LineChart } from "./line-chart";
import { BigButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const STEP = 2500;

type Props = {
  company: Company;
  shares: number;
  cash: number;
  onBuy: (cents: number) => void;
  onBack: () => void;
};

export function CompanyPage({ company, shares, cash, onBuy, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [range, setRange] = useState<Range>("Month");
  const [picked, setPicked] = useState(24);
  const [amount, setAmount] = useState(5000);
  const [bought, setBought] = useState(0);
  const prices = company.prices[range];
  const color = colors[company.color];
  const price = money(Math.round((prices[picked] ?? 0) * 100));
  const says = picked === 24 ? `${change(prices)} ${moment(range, picked)}` : moment(range, picked);
  const enough = amount <= cash;
  const small = height < 640;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}>
        <View style={styles.side}>
          <Pressable
            role="button"
            aria-label="Back"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={26} color={colors.words} />
          </Pressable>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
            {company.name}
          </Text>
          <Text style={styles.note}>{company.what}</Text>
          <View style={[styles.price, small && { marginTop: 10 }]}>
            <Text maxFontSizeMultiplier={1.2} style={[styles.now, { color }]}>
              {price}
            </Text>
            <Text style={styles.note}>{says}</Text>
          </View>
        </View>

        <View style={styles.chart}>
          <LineChart
            key={range}
            prices={prices}
            color={color}
            width={width}
            height={small ? 108 : height * 0.25}
            picked={picked}
            says={`${price}, ${moment(range, picked)}`}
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
                setPicked(24);
              }}
              style={[styles.range, name === range && { borderTopColor: color }]}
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
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.row}>
          <Step label="€25 less" off={amount <= STEP} onPress={() => setAmount(amount - STEP)} />
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.amount}>
            €{amount / 100}
          </Text>
          <Step
            plus
            label="€25 more"
            off={amount + STEP > cash}
            onPress={() => setAmount(amount + STEP)}
          />
        </View>
        <BigButton
          color={color}
          off={!enough}
          word={enough ? `Buy €${amount / 100} of ${company.name}` : "Not enough cash"}
          onPress={() => {
            onBuy(amount);
            setBought(bought + amount);
          }}
        />
        <Text aria-live="polite" style={styles.own}>
          {bought > 0 ? `€${bought / 100} added. ` : ""}You own {money(worth(company, shares))} of
          it.{"\n"}Prices fall as well as rise.
        </Text>
      </View>
    </View>
  );
}

type StepProps = { label: string; plus?: boolean; off: boolean; onPress: () => void };

function Step({ label, plus = false, off, onPress }: StepProps) {
  const Icon = plus ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, off && { opacity: 0.4 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={24} color={colors.words} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ground },
  side: { paddingHorizontal: 24 },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1.2,
    color: colors.words,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  price: { flexDirection: "row", alignItems: "baseline", gap: 12, marginTop: 22 },
  now: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    fontVariant: ["tabular-nums"],
  },
  chart: { flexGrow: 1, justifyContent: "center", paddingVertical: 8 },
  ranges: { flexDirection: "row", gap: 8, paddingHorizontal: 24 },
  range: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 3,
    borderTopColor: colors.line,
  },
  rangeWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.muted },
  foot: { gap: 12, paddingTop: 10, paddingHorizontal: 24, backgroundColor: colors.ground },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  step: {
    width: 56,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raised,
    borderRadius: 4,
  },
  amount: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -1,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  own: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    color: colors.muted,
  },
});
