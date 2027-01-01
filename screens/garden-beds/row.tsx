import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Row, readyOn, sownOn, weight } from "./data";
import { Button, Round } from "./parts";
import { Stem } from "./stem";
import { colors, fonts, tight } from "./theme";
import { veg } from "./vegetables";

const STEP = 50;

type Props = {
  row: Row;
  onChange: (next: Partial<Row>) => void;
  onRemove: () => void;
  onBack: () => void;
};

const ago = (days: number) =>
  days === 0 ? "Watered today" : days === 1 ? "Watered yesterday" : `Watered ${days} days ago`;

export function RowPage({ row, onChange, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const kind = veg(row.veg);
  const title = Math.min(width * 0.13, 54);
  const ready = row.age >= kind.weeks;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 20 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.top}>
          <Round label="Back" icon={ArrowLeft} onPress={onBack} />
          <Round label="Take this row out" icon={Trash2} onPress={onRemove} />
        </View>
        <Stem
          id={row.veg}
          age={row.age}
          weeks={kind.weeks}
          width={width}
          height={Math.max(200, height * 0.34)}
        />
        <View style={styles.side}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.15 }]}
          >
            {kind.many}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.when}>
            {kind.sow ? "Sown" : "Planted"} {row.age === 0 ? "today" : sownOn(row.age)}.{" "}
            {ready ? "Ready to pick." : `First ones around ${readyOn(row)}.`}
          </Text>
          <View style={styles.line}>
            <View style={styles.flex}>
              <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.name}>
                {ago(row.dry)}
              </Text>
              <Text maxFontSizeMultiplier={1.15} style={styles.small}>
                {kind.water}
              </Text>
            </View>
          </View>
          <View style={styles.line}>
            <View style={styles.flex}>
              <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.name}>
                {weight(row.grams)} came in
              </Text>
            </View>
            <Round
              label={`${STEP} grams less`}
              icon={Minus}
              off={row.grams === 0}
              onPress={() => onChange({ grams: row.grams - STEP })}
            />
            <Round
              label={`${STEP} grams more`}
              icon={Plus}
              onPress={() => onChange({ grams: row.grams + STEP })}
            />
          </View>
          <TextInput
            aria-label="Note"
            value={row.note}
            onChangeText={(note) => onChange({ note })}
            placeholder="Write a note"
            placeholderTextColor={colors.muted}
            multiline
            maxFontSizeMultiplier={1.2}
            style={styles.note}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={row.dry === 0 ? "Done for today" : "I watered it"}
          off={row.dry === 0}
          onPress={() => onChange({ dry: 0 })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  top: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24 },
  side: { paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    letterSpacing: -1.8,
    marginTop: 10,
    color: colors.ink,
  },
  when: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    marginBottom: 12,
    color: colors.ink,
  },
  line: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 2,
    borderColor: colors.cool,
  },
  flex: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  note: {
    ...tight,
    minHeight: 56,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    paddingHorizontal: 18,
    paddingVertical: 15,
    color: colors.ink,
    backgroundColor: colors.cool,
    borderRadius: 20,
  },
  foot: { paddingTop: 8, paddingHorizontal: 24 },
});
