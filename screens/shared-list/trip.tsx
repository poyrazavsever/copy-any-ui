import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AISLES, type Item, money, NAMES, split, type Who } from "./data";
import { Halves } from "./halves";
import { Back, Button } from "./parts";
import { Receipt } from "./receipt";
import { colors, fonts, tight } from "./theme";

const TWO: Who[] = ["nell", "otto"];

type Props = {
  /** Only what is in the basket. */
  items: Item[];
  paid: Who;
  settled: boolean;
  onPaid: (who: Who) => void;
  onEdit: (key: string, part: Partial<Item>) => void;
  onSettle: () => void;
  onNew: () => void;
  onBack: () => void;
};

/** At the till: what it came to, who it was for, and what one owes the other. */
export function TripPage(props: Props) {
  const { items, paid, settled, onPaid, onEdit, onSettle, onNew, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const parts = split(items, paid);
  const total = parts.nell + parts.otto;
  const other: Who = paid === "nell" ? "otto" : "nell";
  const owed = parts[other];
  const size = Math.min(width * 0.2, height * 0.1, 84);
  const walked = AISLES.flatMap((aisle) => items.filter((one) => one.aisle === aisle.id));

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <View style={[styles.pad, { paddingTop: insets.top + 4 }]}>
        <Back onPress={onBack} />
      </View>
      <ScrollView
        style={styles.fill}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.pad}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.total, { fontSize: size, lineHeight: size * 1.06 }]}
          >
            {money(total)}
          </Text>
          <View role="radiogroup" aria-label="Who paid" style={styles.payers}>
            {TWO.map((who) => (
              <Pressable
                key={who}
                role="radio"
                aria-checked={paid === who}
                onPress={() => onPaid(who)}
                style={[styles.payer, paid === who && styles.payerOn]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.payerWord, paid === who && { color: colors.white }]}
                >
                  {NAMES[who]} paid
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Halves parts={parts} tall={Math.min(height * 0.19, 170)} />
        <View style={styles.pad}>
          <Text style={styles.hint}>Not for both? Tap a letter.</Text>
          {walked.map((item) => (
            <Receipt key={item.key} item={item} onEdit={(part) => onEdit(item.key, part)} />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {settled || owed === 0 ? (
          <Button
            word={settled ? "Settled. Start a new list" : "Start a new list"}
            onPress={onNew}
          />
        ) : (
          <Button word={`${NAMES[other]} pays ${NAMES[paid]} ${money(owed)}`} onPress={onSettle} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  fill: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: 16 },
  pad: { paddingHorizontal: 24 },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  payers: { flexDirection: "row", gap: 8, paddingTop: 12, paddingBottom: 20 },
  payer: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 23,
    backgroundColor: colors.pale,
  },
  payerOn: { backgroundColor: colors.ink },
  payerWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  hint: {
    ...tight,
    paddingTop: 18,
    paddingBottom: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  foot: { paddingTop: 12, paddingHorizontal: 16, backgroundColor: colors.white },
});
