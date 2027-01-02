import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AddSpend } from "./add";
import { type Code, find, LEGS, RATE_DAY, type Spend } from "./data";
import { convert, fitSize, price, rate, total } from "./money";
import { Arrive, MainButton, type Page, Tabs } from "./parts";
import { colors, fonts, GROUND, tight } from "./theme";

type TripProps = {
  leg: Code;
  /** The other currency of the pair, usually the one from home. */
  other: Code;
  spends: Spend[];
  /** The amount from the change page, offered when you write down a spend. */
  amount: string;
  adding: boolean;
  onAdding: (open: boolean) => void;
  onLeg: (leg: Code) => void;
  onAdd: (what: string, paid: number) => void;
  onUndo: () => void;
  onOpen: (page: Page) => void;
};

/** What you spent in one country, in both currencies. */
export function TripPage(props: TripProps) {
  const { leg, other, spends, amount, adding, onAdding, onLeg, onAdd, onUndo, onOpen } = props;
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [added, setAdded] = useState<Code | null>(null);
  const { ground, ink } = GROUND[leg];
  const paid = price(total(spends, leg), leg);
  const back = price(total(spends, other), other);
  const size = Math.min(fitSize(paid, width - 84, 66), fitSize(back, width - 84, 66));
  const sum = [styles.sum, { color: ink, fontSize: size, lineHeight: size * 1.1 }];

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 20 }}>
        <View role="radiogroup" aria-label="Country" style={styles.legs}>
          {LEGS.map((code) => (
            <Pressable
              key={code}
              role="radio"
              aria-checked={code === leg}
              onPress={() => onLeg(code)}
              style={({ pressed }) => [styles.leg, pressed && { opacity: 0.6 }]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.legWord, code === leg && { color: colors.ink }]}
              >
                {find(code).country}
              </Text>
            </Pressable>
          ))}
        </View>
        <Arrive key={leg} x={30}>
          <View style={[styles.sums, { backgroundColor: ground }]}>
            <Text maxFontSizeMultiplier={1} style={sum}>
              {paid}
            </Text>
            <Text maxFontSizeMultiplier={1} style={sum}>
              {back}
            </Text>
            <Text maxFontSizeMultiplier={1.5} style={[styles.rate, { color: ink }]}>
              {`All at the rate of ${RATE_DAY}\n${rate(leg, other)}`}
            </Text>
          </View>
          {spends.map((one) => (
            <View key={one.id} style={styles.row}>
              <View style={styles.what}>
                <Text style={styles.strong}>{one.what}</Text>
                <Text style={styles.soft}>{one.day}</Text>
              </View>
              <View style={styles.paid}>
                <Text style={styles.strong}>{price(one.paid, leg)}</Text>
                <Text style={styles.soft}>{price(convert(one.paid, leg, other), other)}</Text>
              </View>
            </View>
          ))}
        </Arrive>
      </ScrollView>
      <View style={styles.foot}>
        {added === leg && (
          <Pressable
            role="button"
            onPress={() => {
              setAdded(null);
              onUndo();
            }}
            style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.strong}>
              Undo
            </Text>
          </Pressable>
        )}
        <MainButton word="Add a spend" onPress={() => onAdding(true)} />
      </View>
      <Tabs open="trip" ink={colors.ink} onOpen={onOpen} />
      {adding && (
        <AddSpend
          leg={leg}
          other={other}
          amount={amount}
          onClose={() => onAdding(false)}
          onAdd={(what, sumPaid) => {
            onAdd(what, sumPaid);
            setAdded(leg);
            onAdding(false);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  legs: { flexDirection: "row", paddingHorizontal: 20, gap: 18 },
  leg: { minHeight: 48, justifyContent: "center" },
  legWord: { ...tight, fontFamily: fonts.bold, fontSize: 23, color: "#5C7177" },
  sums: { marginTop: 8, marginBottom: 10, marginHorizontal: 20, padding: 22, paddingTop: 20 },
  sum: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.5 },
  rate: { ...tight, marginTop: 18, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  row: {
    flexDirection: "row",
    gap: 16,
    marginHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  what: { flex: 1, gap: 3 },
  paid: { alignItems: "flex-end", gap: 3 },
  strong: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  soft: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  foot: { flexDirection: "row", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4 },
  undo: { minHeight: 58, justifyContent: "center", paddingRight: 24 },
});
