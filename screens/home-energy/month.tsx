import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { BILL, euro, MONTH } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { moved: boolean; onMoved: (moved: boolean) => void };

export function MonthPage({ moved, onMoved }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const big = Math.min(72, width * 0.18, height * 0.1);
  const { most, tip, used } = MONTH;
  const ahead = BILL.saves - BILL.toPay;

  return (
    <View style={styles.fill}>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.page}>
        <View role="heading" aria-label={`${euro(BILL.toPay)} to pay for ${MONTH.name}`}>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.pay, { fontSize: big, lineHeight: big * 1.14 }]}
          >
            {euro(BILL.toPay)}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.about}>
            to pay for {MONTH.name}
          </Text>
        </View>

        <View style={styles.rows}>
          <Row word={`Bought ${MONTH.bought} kWh`} sum={euro(BILL.cost)} />
          <Row word={`Sold ${MONTH.sold} kWh`} sum={`−${euro(BILL.earned)}`} />
        </View>

        <View style={styles.most}>
          <House share={most.used / used} size={Math.min(width * 0.42, height * 0.2)} />
          <View style={styles.beside}>
            <Text maxFontSizeMultiplier={1.15} style={styles.soft}>
              {used - most.used} kWh{"\n"}everything else
            </Text>
            <View>
              <Text maxFontSizeMultiplier={1.15} style={styles.thing}>
                {most.name}
              </Text>
              <Text maxFontSizeMultiplier={1.15} style={styles.soft}>
                {most.used} of {used} kWh
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.tip} aria-live="polite">
          <Text maxFontSizeMultiplier={1.2} style={styles.title}>
            {moved ? `Water now heats at ${tip.to}` : `Save ${euro(BILL.saves)} a month`}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.why}>
            {moved
              ? `In a month like ${MONTH.name} you end ${euro(ahead)} ahead.`
              : `Heat the water at ${tip.to}, not ${tip.from}. The sun then covers ${tip.moved} kWh you now buy.`}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          role="button"
          onPress={() => onMoved(!moved)}
          style={({ pressed }) => [
            styles.button,
            moved && styles.undo,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text maxFontSizeMultiplier={1.2} style={[styles.press, moved && { color: colors.ink }]}>
            {moved ? `Back to ${tip.from}` : `Heat at ${tip.to}`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({ word, sum }: { word: string; sum: string }) {
  return (
    <View accessible style={styles.row}>
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.sum}>
        {sum}
      </Text>
    </View>
  );
}

/** The whole month's power as a house; the dark part is as large as its share. */
function House({ share, size }: { share: number; size: number }) {
  const roof = size * 0.38;
  const walls = size * 0.72;
  // The roof is half as large as a box of its height, so this keeps the area right.
  const dark = share * (walls + roof / 2);
  return (
    <View aria-hidden>
      <Svg width={size} height={roof + walls}>
        <Path
          d={`M0 ${roof}L${size / 2} 0L${size} ${roof}V${roof + walls}H0Z`}
          fill={colors.mintRest}
        />
        <Rect y={roof + walls - dark} width={size} height={dark} fill={colors.ink} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 4 },
  foot: { paddingHorizontal: 24, paddingTop: 14 },
  pay: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  about: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  rows: { marginTop: 18, gap: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  word: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.inkSoft },
  sum: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  most: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 22,
    paddingVertical: 24,
  },
  beside: { flex: 1, gap: 18 },
  thing: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 27, color: colors.ink },
  soft: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  tip: { gap: 6 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  why: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.inkSoft },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  undo: { backgroundColor: "transparent" },
  press: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.onEvening },
});
