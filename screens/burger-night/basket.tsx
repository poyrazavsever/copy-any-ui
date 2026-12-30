import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { buildWords, DELIVERY, DOOR, foodPrice, itemOf, type Line, linePrice, money } from "./data";
import { MainButton, Stepper, TopBar } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  basket: Line[];
  sent: boolean;
  onChange: (line: Line, by: number) => void;
  onSend: () => void;
  onBack: () => void;
};

export function BasketPage({ basket, sent, onChange, onSend, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const food = foodPrice(basket);
  const empty = basket.length === 0;

  return (
    <View style={[styles.page, { paddingTop: insets.top + 6 }]}>
      <TopBar title={sent ? "On its way" : "Your basket"} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.body}>
        {empty && <Text style={styles.empty}>Nothing in here yet. The grill is still hot.</Text>}
        {basket.map((line) => (
          <LineRow
            key={line.build ? buildWords(line.build) : line.id}
            line={line}
            fixed={sent}
            onChange={(by) => onChange(line, by)}
          />
        ))}
        {!empty && (
          <View style={styles.sums}>
            <Sum name="Food" value={money(food)} />
            <Sum name={`Delivery to ${DOOR.street}`} value={money(DELIVERY)} />
          </View>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {!empty && (
          <View aria-live="polite" style={styles.total}>
            <Text maxFontSizeMultiplier={1.2} style={styles.totalWord}>
              {sent ? "At your door" : "Total"}
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.large}>
              {sent ? DOOR.at : money(food + DELIVERY)}
            </Text>
          </View>
        )}
        {sent || empty ? (
          <MainButton word="Back to the menu" onPress={onBack} />
        ) : (
          <MainButton word="Order now" price={DOOR.wait} onPress={onSend} />
        )}
      </View>
    </View>
  );
}

type LineRowProps = { line: Line; fixed: boolean; onChange: (by: number) => void };

function LineRow({ line, fixed, onChange }: LineRowProps) {
  const { width } = useWindowDimensions();
  const item = itemOf(line.id);
  return (
    <View style={styles.line}>
      <Image
        source={item.picture}
        alt=""
        contentFit="cover"
        style={[styles.photo, { width: width < 350 ? 84 : 116 }]}
      />
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
          {line.build ? "Your burger" : item.name}
        </Text>
        <Text style={styles.note}>{line.build ? buildWords(line.build) : item.note}</Text>
        <View style={styles.under}>
          <Text style={styles.price}>{money(linePrice(line))}</Text>
          {fixed ? (
            <Text style={styles.price}>{`×${line.count}`}</Text>
          ) : (
            <Stepper
              name={line.build ? "burger" : item.name}
              count={line.count}
              onChange={onChange}
            />
          )}
        </View>
      </View>
    </View>
  );
}

function Sum({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.sum}>
      <Text style={[styles.sumWord, { flex: 1 }]}>{name}</Text>
      <Text style={styles.sumWord}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  empty: {
    ...tight,
    marginTop: 12,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
  },
  line: { flexDirection: "row", gap: 14, paddingVertical: 14 },
  photo: { height: 132, borderRadius: 12 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.display, fontSize: 27, lineHeight: 31, color: colors.cream },
  note: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  under: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  price: {
    ...tight,
    paddingVertical: 11,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.cream,
  },
  sums: { flex: 1, justifyContent: "flex-end", gap: 6, paddingTop: 20 },
  sum: { flexDirection: "row", gap: 12 },
  sumWord: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  total: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 6,
  },
  totalWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.cream },
  large: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 58,
    lineHeight: 64,
    letterSpacing: -0.5,
    color: colors.mustard,
  },
  foot: { paddingTop: 8, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: colors.line },
});
