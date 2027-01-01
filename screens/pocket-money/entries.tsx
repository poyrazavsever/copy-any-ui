import { StyleSheet, Text, View } from "react-native";
import { BEFORE, type Entry, euros } from "./data";
import { colors, fonts, tight } from "./theme";

/** What came in and went out, newest first. With the last line it adds up to the purse. */
export function Entries({ entries }: { entries: Entry[] }) {
  return (
    <View style={styles.list}>
      {entries.map((one) => (
        <View key={one.id} style={styles.entry}>
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.3} style={styles.text}>
              {one.text}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.when}>
              {one.when}
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.amount, { color: one.cents > 0 ? colors.green : colors.red }]}
          >
            {one.cents > 0 ? "+" : "−"}
            {euros(one.cents)}
          </Text>
        </View>
      ))}
      <View style={styles.entry}>
        <Text maxFontSizeMultiplier={1.3} style={[styles.when, styles.words]}>
          In the purse before
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={[styles.amount, { color: colors.muted }]}>
          {euros(BEFORE)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24, paddingTop: 14 },
  entry: { flexDirection: "row", alignItems: "center", paddingVertical: 11, gap: 12 },
  words: { flex: 1 },
  text: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  amount: { ...tight, fontFamily: fonts.strong, fontSize: 19, fontVariant: ["tabular-nums"] },
});
