import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, find, PARTS, type Part, ROOM } from "./data";
import { Back, Button } from "./parts";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  picked: Record<Part, string>;
  areas: Record<Part, number>;
  total: number;
  ordered: boolean;
  onArea: (part: Part, area: number) => void;
  onOrdered: (ordered: boolean) => void;
  onBack: () => void;
};

/** The materials as one stack of swatches down the left side, each with its own sum. */
export function Order({ picked, areas, total, ordered, onArea, onOrdered, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const sum = total + ROOM.delivery;

  const step = (part: Part, to: number, Icon: typeof Plus) => {
    const off = to < 1 || to > 99;
    return (
      <Pressable
        role="button"
        aria-label={`${to < areas[part] ? "Less" : "More"} ${find(picked[part]).name}`}
        aria-disabled={off}
        disabled={off}
        onPress={() => onArea(part, to)}
        style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.4 }]}
      >
        <Icon size={20} strokeWidth={2} color={colors.ink} />
      </Pressable>
    );
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 12 }}>
        <View style={styles.top}>
          <Back label="Back to the board" onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {ROOM.name}
          </Text>
        </View>

        {PARTS.map((part) => {
          const material = find(picked[part]);
          return (
            <View key={part} style={styles.row}>
              <Image alt="" source={material.photo} style={{ width: width * 0.27 }} />
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {material.name}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.price}>
                  €{material.price} per m²
                </Text>
                <View style={styles.sums}>
                  {step(part, areas[part] - 1, Minus)}
                  <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.area}>
                    {areas[part]} m²
                  </Text>
                  {step(part, areas[part] + 1, Plus)}
                  <Text maxFontSizeMultiplier={1.1} style={styles.sum}>
                    {euros(material.price * areas[part])}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        <View style={styles.end}>
          <View style={styles.line}>
            <Text style={styles.price}>Delivery</Text>
            <Text style={styles.name}>{euros(ROOM.delivery)}</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.name}>Total</Text>
            <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.total}>
              {euros(sum)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {ordered && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.note}>
            Ordered. We'll call you to agree on a day.
          </Text>
        )}
        <Button
          quiet={ordered}
          label={ordered ? "Change the order" : "Order materials"}
          onPress={() => onOrdered(!ordered)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.table },
  top: { flexDirection: "row", alignItems: "center", paddingBottom: 14, paddingLeft: EDGE - 14 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  row: { flexDirection: "row" },
  words: {
    flex: 1,
    gap: 2,
    marginLeft: 16,
    marginRight: EDGE,
    paddingTop: 16,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  sums: { flexDirection: "row", alignItems: "center", marginTop: 8, marginLeft: -12 },
  step: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  area: {
    ...tight,
    minWidth: 48,
    fontFamily: fonts.body,
    fontSize: 17,
    textAlign: "center",
    color: colors.ink,
  },
  sum: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 19,
    textAlign: "right",
    color: colors.ink,
  },
  end: { gap: 8, paddingTop: 18, paddingHorizontal: EDGE },
  line: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  foot: { gap: 12, paddingTop: 10, paddingHorizontal: EDGE },
  note: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.ink },
});
