import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg from "react-native-svg";
import { Cloth } from "./clothes";
import { BAG, type Counts, euros, PIECES, type PieceId, sum } from "./data";
import { Foot } from "./parts";
import { Sack } from "./sack";
import { colors, fonts, tight } from "./theme";

type Props = { counts: Counts; onCounts: (counts: Counts) => void; onNext: () => void };

export function Bag({ counts, onCounts, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const weight = sum(counts, "weight");
  const pieces = PIECES.reduce((all, piece) => all + counts[piece.id], 0);
  const sack = Math.min(width * 0.84, height * 0.4, height - insets.top - insets.bottom - 372);
  const row = Math.min(70, Math.max(56, height * 0.078));

  const change = (id: PieceId, by: number) => onCounts({ ...counts, [id]: counts[id] + by });

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 12 }}>
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            Fill your bag
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.weight}>
            {`${(weight / 1000).toFixed(1)} of ${BAG / 1000} kg`}
          </Text>
        </View>

        <View aria-hidden style={styles.sack}>
          <Sack counts={counts} size={Math.max(150, sack)} />
        </View>

        <View style={styles.rows}>
          {PIECES.map((piece) => {
            const count = counts[piece.id];
            const full = weight + piece.weight > BAG;
            return (
              <View key={piece.id} style={[styles.row, { minHeight: row }]}>
                <Svg aria-hidden width={34} height={34} viewBox="0 0 64 64">
                  <Cloth id={piece.id} color={piece.color} />
                </Svg>
                <View style={styles.words}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                    {piece.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                    {euros(piece.price)}
                  </Text>
                </View>
                <Step
                  label={`One less, ${piece.name}`}
                  off={count === 0}
                  onPress={() => change(piece.id, -1)}
                />
                <Text maxFontSizeMultiplier={1.2} style={styles.count}>
                  {count}
                </Text>
                <Step
                  plus
                  label={`One more, ${piece.name}`}
                  off={full}
                  onPress={() => change(piece.id, 1)}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>
      <Foot
        price={sum(counts, "price")}
        note={pieces === 1 ? "1 piece" : `${pieces} pieces`}
        word="Pick a day"
        off={pieces === 0}
        onPress={onNext}
      />
    </View>
  );
}

type StepProps = { label: string; plus?: boolean; off: boolean; onPress: () => void };

function Step({ label, plus, off, onPress }: StepProps) {
  const Icon = plus ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        plus && { backgroundColor: colors.pinkPale },
        pressed && { backgroundColor: colors.pink },
        off && { opacity: 0.4 },
      ]}
    >
      <Icon size={20} strokeWidth={3} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  head: { paddingHorizontal: 20 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  weight: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  sack: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 4 },
  rows: { paddingHorizontal: 20, paddingBottom: 6 },
  row: { flexDirection: "row", alignItems: "center" },
  words: { flex: 1, paddingLeft: 14 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 23, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  step: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cloud,
    borderRadius: 23,
  },
  count: {
    ...tight,
    width: 44,
    fontFamily: fonts.strong,
    fontSize: 21,
    textAlign: "center",
    color: colors.ink,
  },
});
