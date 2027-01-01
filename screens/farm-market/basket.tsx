import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Awning } from "./awning";
import { amountOf, type Basket, cost, euro, stops, TIMES, total } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  basket: Basket;
  time: string;
  held: boolean;
  onTime: (time: string) => void;
  onHold: (held: boolean) => void;
  onStall: (id: string) => void;
  onBack: () => void;
};

/** One walk through the square: the stops in order, what to pay at each, and when you come. */
export function BasketPage({ basket, time, held, onTime, onHold, onStall, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const size = Math.min(42, useWindowDimensions().width * 0.108);
  const list = stops(basket);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: size }]}
          >
            {list.length === 0 ? "Nothing yet" : held ? `See you at ${time}` : "Your way round"}
          </Text>
        </View>
        <View style={styles.list}>
          {list.map(({ stall, goods }) => (
            <Pressable
              key={stall.id}
              role="button"
              aria-label={`${stall.name}, ${goods.map((one) => `${one.name} ${amountOf(one, basket[one.id] ?? 0)}`).join(", ")}`}
              onPress={() => onStall(stall.id)}
              style={({ pressed }) => [styles.stop, pressed && { opacity: 0.6 }]}
            >
              <Awning colors={stall.awning} width={50} height={38} stripes={5} />
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.1} style={styles.name}>
                  {stall.name}
                </Text>
                {goods.map((one) => (
                  <Text key={one.id} maxFontSizeMultiplier={1.1} style={styles.good}>
                    {`${one.name}, ${amountOf(one, basket[one.id] ?? 0)}`}
                  </Text>
                ))}
              </View>
              <Text maxFontSizeMultiplier={1.1} style={styles.price}>
                {euro(goods.reduce((sum, one) => sum + cost(one, basket[one.id] ?? 0), 0))}
              </Text>
            </Pressable>
          ))}
        </View>
        {list.length > 0 && (
          <View style={[styles.side, styles.sum]}>
            <Text maxFontSizeMultiplier={1.1} style={styles.pay}>
              Pay at the stalls
            </Text>
            <Text maxFontSizeMultiplier={1} style={styles.total}>
              {euro(total(basket))}
            </Text>
          </View>
        )}
      </ScrollView>
      {list.length > 0 && !held && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          role="radiogroup"
          aria-label="Pick up at"
          style={styles.strip}
          contentContainerStyle={styles.times}
        >
          {TIMES.map((one) => {
            const on = one === time;
            return (
              <Pressable
                key={one}
                role="radio"
                aria-checked={on}
                onPress={() => onTime(one)}
                style={[styles.time, on && { backgroundColor: colors.white }]}
              >
                <Text maxFontSizeMultiplier={1.1} style={styles.timeWord}>
                  {one}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {list.length === 0 ? (
          <Button word="Back to the square" onPress={onBack} />
        ) : held ? (
          <Button word="Change the time" onPress={() => onHold(false)} />
        ) : (
          <Button word="Put it aside for" value={time} onPress={() => onHold(true)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.lemon },
  scroll: { flexGrow: 1, paddingBottom: 8 },
  side: { paddingHorizontal: 20 },
  title: {
    ...tight,
    marginTop: 12,
    letterSpacing: -1.4,
    fontFamily: fonts.big,

    lineHeight: 47,
    color: colors.aubergine,
  },
  list: { paddingTop: 12 },
  stop: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    color: colors.aubergine,
  },
  good: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.aubergine },
  price: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
    color: colors.aubergine,
  },
  sum: {
    marginTop: "auto",
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  pay: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.aubergine },
  total: {
    ...tight,
    letterSpacing: -1.5,
    fontFamily: fonts.big,
    fontSize: 46,
    lineHeight: 54,
    color: colors.aubergine,
  },
  strip: { flexGrow: 0, flexShrink: 0 },
  times: { gap: 6, paddingHorizontal: 20, paddingTop: 8 },
  time: {
    minWidth: 72,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: colors.line,
  },
  timeWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.aubergine,
  },
  foot: { paddingHorizontal: 20, paddingTop: 12 },
});
