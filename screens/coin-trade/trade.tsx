import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  amount,
  COINS,
  type CoinId,
  type Held,
  money,
  type Order,
  orderFor,
  SAMPLE,
  type Side,
} from "./data";
import { BigButton, CoinSign } from "./parts";
import { ShareDots } from "./share-dots";
import { colors, fonts, tight } from "./theme";

const QUICK = [
  { word: "25%", share: 0.25 },
  { word: "50%", share: 0.5 },
  { word: "75%", share: 0.75 },
  { word: "Max", share: 1 },
];
const SIDES: Side[] = ["buy", "sell"];

type Props = {
  held: Held;
  cash: number;
  coin: CoinId;
  onTrade: (order: Order) => void;
  onBack: () => void;
};

export function Trade({ held, cash, coin, onTrade, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [side, setSide] = useState<Side>(SAMPLE.side);
  const [share, setShare] = useState<number>(SAMPLE.share);
  const order = orderFor(coin, side, share, held, cash);
  const { name, price } = COINS[coin];
  const sum = money(order.cents);
  // Long sums get smaller letters, so they stay on one line.
  const size = Math.min(((width - 72) / sum.length) * 1.66, height * 0.115, 96);
  const small = height < 640;
  const verb = side === "buy" ? "Buy" : "Sell";

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + 6,
        paddingBottom: Math.max(insets.bottom - 14, 12),
      }}
    >
      <View style={styles.top}>
        <Pressable
          role="button"
          aria-label="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={24} color={colors.words} />
        </Pressable>
        <View style={[styles.coin, small && { paddingVertical: 2 }]}>
          <View style={styles.words}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
              {name}
            </Text>
            <Text style={styles.price}>{money(price)} for one</Text>
          </View>
          <CoinSign coin={coin} size={64} />
        </View>
      </View>

      <View style={[styles.panel, small && { padding: 16 }]}>
        <View role="radiogroup" aria-label="Buy or sell" style={styles.sides}>
          {SIDES.map((id) => (
            <Pressable
              key={id}
              role="radio"
              aria-checked={id === side}
              onPress={() => setSide(id)}
              style={[styles.choice, id === side && styles.chosen]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.choiceWord}>
                {id === "buy" ? "Buy" : "Sell"}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.middle, small && { paddingTop: 8, paddingBottom: 4 }]}>
          <Text
            maxFontSizeMultiplier={1.05}
            style={[styles.sum, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {sum}
          </Text>
          <Text aria-live="polite" style={styles.units}>
            {side === "buy" ? "gets you" : "for"} {amount(order.units)} {name}
          </Text>
        </View>

        <ShareDots
          share={share}
          width={width - 16 - (small ? 32 : 40)}
          says={`${sum}, ${Math.round(share * 100)} percent`}
          onShare={setShare}
        />
        <View style={styles.quick}>
          {QUICK.map((step) => (
            <Pressable
              key={step.word}
              role="button"
              aria-label={`${step.word} of your ${side === "buy" ? "cash" : name}`}
              onPress={() => setShare(step.share)}
              style={({ pressed }) => [
                styles.step,
                share === step.share && styles.chosen,
                pressed && { opacity: 0.6 },
              ]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.choiceWord}>
                {step.word}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.have}>
          {side === "buy" ? `${money(cash)} in cash` : `You own ${amount(held[coin])} ${name}`}
        </Text>
        <BigButton
          dark
          off={order.cents <= 0}
          word={`${verb} ${name}`}
          onPress={() => onTrade(order)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.plum },
  top: { flex: 1, paddingHorizontal: 24 },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  coin: { flex: 1, flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 14 },
  words: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1.6,
    color: colors.words,
  },
  price: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  panel: {
    marginHorizontal: 8,
    padding: 20,
    backgroundColor: colors.lime,
    borderRadius: 40,
  },
  sides: { flexDirection: "row", gap: 8 },
  choice: {
    minWidth: 76,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  chosen: { backgroundColor: colors.limeDeep },
  choiceWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.onLime },
  middle: { paddingTop: 22, paddingBottom: 14 },
  sum: {
    ...tight,
    fontFamily: fonts.display,
    fontVariant: ["tabular-nums"],
    letterSpacing: -2.4,
    color: colors.onLime,
  },
  units: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.onLimeMuted,
  },
  quick: { flexDirection: "row", gap: 6, marginTop: 6 },
  step: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  have: {
    ...tight,
    marginTop: 14,
    marginBottom: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    color: colors.onLimeMuted,
  },
});
