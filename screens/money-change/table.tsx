import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Code, find, RATE_DAY } from "./data";
import { convert, figure, fitSize, rate } from "./money";
import { Ground, type Page, SwapButton, Tabs } from "./parts";
import { fonts, GROUND, tight } from "./theme";

const NOTES = [1, 5, 10, 20, 50];
const SCALES = [1, 10, 100];

type TableProps = {
  left: Code;
  right: Code;
  onSwap: () => void;
  /** Takes the amount of a row to the change page. */
  onRow: (amount: number) => void;
  onOpen: (page: Page) => void;
};

/** The prices you meet most, ready to read. The colours stand side by side here. */
export function TablePage({ left, right, onSwap, onRow, onOpen }: TableProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Small money starts higher: nobody asks what 1 forint is.
  const [scales, setScales] = useState<Record<Code, number>>({ EUR: 1, PLN: 1, CZK: 10, HUF: 100 });
  const scale = scales[left];
  const rows = NOTES.map((note) => {
    const amount = note * scale;
    return { amount, from: figure(amount, left), to: figure(convert(amount, left, right), right) };
  });
  const column = Math.round(width * 0.38);
  const most = Math.min(64, height * 0.064);
  // One size for both columns, set by the longest number in them.
  const size = Math.min(
    ...rows.map(({ from }) => fitSize(from, column - 34, most)),
    ...rows.map(({ to }) => fitSize(to, width - column - 60, most)),
  );
  const figureStyle = [styles.figure, { fontSize: size, lineHeight: size * 1.12 }];
  const from = { color: GROUND[left].ink };
  const to = { color: GROUND[right].ink };

  return (
    <ScrollView bounces={false} contentContainerStyle={styles.page}>
      <Ground color={GROUND[right].ground} from="left" />
      <View style={styles.sides}>
        <View style={[styles.left, { width: column }]}>
          <Ground color={GROUND[left].ground} from="right" />
        </View>
        <View style={[styles.head, { marginTop: insets.top + 12 }]}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.name, from, { width: column - 48 }]}>
            {find(left).name}
          </Text>
          <SwapButton sideways onPress={onSwap} />
          <Text maxFontSizeMultiplier={1.2} style={[styles.name, to, styles.right]}>
            {find(right).name}
          </Text>
        </View>
        {rows.map((row) => (
          <Pressable
            key={row.amount}
            role="button"
            aria-label={`${row.from} ${find(left).name} is ${row.to} ${find(right).name}`}
            accessibilityHint="Opens it on the change page"
            onPress={() => onRow(row.amount)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1} style={[figureStyle, from, { width: column - 20 }]}>
              {row.from}
            </Text>
            <Text maxFontSizeMultiplier={1} style={[figureStyle, to, styles.to]}>
              {row.to}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.foot}>
        <View role="radiogroup" aria-label="Size of the prices" style={styles.scales}>
          {SCALES.map((one) => {
            const on = one === scale;
            return (
              <Pressable
                key={one}
                role="radio"
                aria-checked={on}
                onPress={() => setScales((all) => ({ ...all, [left]: one }))}
                style={[
                  styles.scale,
                  { borderColor: GROUND[right].ink },
                  on && { backgroundColor: GROUND[right].ink },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.scaleWord, to, on && { color: GROUND[right].ground }]}
                >
                  {`${one} to ${figure(one * 50, left)}`}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text maxFontSizeMultiplier={1.4} style={[styles.rate, to]}>
          {`${rate(left, right)}. Saved rate, ${RATE_DAY}`}
        </Text>
      </View>
      <Tabs open="table" ink={GROUND[right].ink} onOpen={onOpen} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  sides: { flexGrow: 1, paddingBottom: 12 },
  left: { position: "absolute", top: 0, bottom: 0, left: 0 },
  head: { flexDirection: "row", alignItems: "center", paddingLeft: 20, marginBottom: 8 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 22 },
  right: { paddingLeft: 12 },
  row: { flex: 1, minHeight: 50, flexDirection: "row", alignItems: "center", paddingLeft: 20 },
  figure: { ...tight, fontFamily: fonts.bold, letterSpacing: -1 },
  to: { flex: 1, paddingLeft: 40 },
  foot: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  scales: { flexDirection: "row" },
  scale: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    marginRight: -2,
  },
  scaleWord: { ...tight, fontFamily: fonts.bold, fontSize: 15 },
  rate: { ...tight, marginTop: 12, fontFamily: fonts.body, fontSize: 15, lineHeight: 20 },
});
