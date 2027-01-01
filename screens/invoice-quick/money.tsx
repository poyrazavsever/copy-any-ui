import { Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { add, dueWords, euros, type Invoice, MONTH, type State, stateOf } from "./data";
import { Lengths } from "./lengths";
import { Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

const TITLES: Record<State, string> = {
  owed: "Not due yet",
  late: "Late by now",
  paid: `Paid in ${MONTH}`,
};

type Props = {
  invoices: Invoice[];
  picked: State | null;
  onPick: (state: State | null) => void;
  onOpen: (id: number) => void;
  onNew: () => void;
};

export function Money({ invoices, picked, onPick, onOpen, onNew }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const shown = picked ? invoices.filter((one) => stateOf(one) === picked) : invoices;
  const sum = add(picked ? shown : invoices.filter((one) => one.step < 3));
  const big = Math.min(width * 0.148, height * 0.09, 64);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + Math.min(24, height * 0.025),
          paddingBottom: 12,
        }}
      >
        <View style={styles.side}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {picked ? TITLES[picked] : "Still to come in"}
          </Text>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.big, { fontSize: big, lineHeight: big * 1.2 }]}
          >
            {euros(sum)}
          </Text>
        </View>
        <Lengths
          invoices={invoices}
          picked={picked}
          high={Math.min(128, height * 0.15)}
          onPick={onPick}
        />
        <View style={styles.list}>
          {shown.map((one) => (
            <Pressable
              key={one.id}
              role="button"
              onPress={() => onOpen(one.id)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.55 }]}
            >
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.3} style={styles.client}>
                  {one.client}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.due, stateOf(one) === "late" && styles.late]}
                >
                  {dueWords(one)}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.sum}>
                {euros(one.sum)}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <Foot word="New invoice" icon={Plus} onPress={onNew} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  side: { paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.ink },
  big: {
    ...tight,
    fontFamily: fonts.strong,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  list: { paddingHorizontal: 20, paddingTop: 18 },
  row: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  words: { flex: 1, paddingVertical: 10 },
  client: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  due: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  late: { fontFamily: fonts.strong, color: colors.ink },
  sum: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
