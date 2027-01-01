import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dough, feel, grams, MOST_LOAVES, WATER } from "./data";
import { Back, Step } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  loaves: number;
  water: number;
  onLoaves: (loaves: number) => void;
  onWater: (percent: number) => void;
  onBack: () => void;
};

/** A plain weighing list. Flour is a hundred; the rest follows from it. */
export function Dough({ loaves, water, onLoaves, onWater, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { weights, total } = dough(loaves, water);
  const row = { minHeight: Math.max(50, Math.min(72, height * 0.08)) };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + 4, paddingBottom: Math.max(insets.bottom, 16) },
      ]}
    >
      <View style={styles.top}>
        <Back color={colors.rye} onPress={onBack} />
        <View role="radiogroup" aria-label="Loaves" style={styles.loaves}>
          {Array.from({ length: MOST_LOAVES }, (_, index) => index + 1).map((count) => {
            const on = count === loaves;
            return (
              <Pressable
                key={count}
                role="radio"
                aria-checked={on}
                aria-label={`${count} ${count === 1 ? "loaf" : "loaves"}`}
                onPress={() => onLoaves(count)}
                style={[styles.count, on && { backgroundColor: colors.rye }]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.countWord, on && { color: colors.white }]}
                >
                  {count}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={styles.sum}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1} style={styles.total}>
          {grams(total)}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.feel}>
          {loaves === 1 ? "of dough for one loaf" : `of dough, ${grams(total / loaves)} a loaf`}
        </Text>
      </View>
      <View style={styles.list}>
        {weights.map((one) => {
          const wet = one.id === "water";
          return (
            <View key={one.id} style={[styles.row, row, wet && styles.wet]}>
              <View style={styles.line}>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.percent, wet && { color: colors.onRye }]}
                >
                  {one.percent}%
                </Text>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.name, wet && { color: colors.white }]}
                >
                  {one.name}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.grams, wet && { color: colors.white }]}
                >
                  {grams(one.grams)}
                </Text>
              </View>
              {wet && (
                <View style={styles.change}>
                  <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.hand}>
                    {feel(water)}
                  </Text>
                  <Step
                    label="Less water"
                    off={water <= WATER.least}
                    color={colors.white}
                    ground={colors.ryeDeep}
                    onPress={() => onWater(water - WATER.step)}
                  />
                  <Step
                    more
                    label="More water"
                    off={water >= WATER.most}
                    color={colors.white}
                    ground={colors.ryeDeep}
                    onPress={() => onWater(water + WATER.step)}
                  />
                </View>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.flour },
  scroll: { flexGrow: 1 },
  top: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 },
  loaves: { flexDirection: "row" },
  count: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  countWord: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.rye },
  sum: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24 },
  total: {
    ...tight,
    letterSpacing: -2.5,
    fontFamily: fonts.big,
    fontSize: 72,
    lineHeight: 76,
    color: colors.rye,
  },
  feel: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.muted },
  list: { marginTop: "auto" },
  row: { justifyContent: "center", paddingHorizontal: 20 },
  wet: { paddingVertical: 16, backgroundColor: colors.rye },
  line: { flexDirection: "row", alignItems: "baseline" },
  percent: {
    ...tight,
    width: 62,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 30,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 21,
    lineHeight: 30,
    color: colors.ink,
  },
  grams: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 26,
    lineHeight: 34,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  change: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  hand: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    color: colors.onRye,
  },
});
