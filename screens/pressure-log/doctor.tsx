import { useState } from "react";
import { ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { asText, type Mean, MONTH, mean, type Reading, TODAY } from "./data";
import { Action, Head } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  readings: Reading[];
  note: string;
  onNote: (note: string) => void;
  onBack: () => void;
};

/** One tidy page to hold up in the consulting room, or to send ahead. */
export function Doctor({ readings, note, onNote, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);
  const all = mean(readings);
  const rows: { name: string; of: Mean | null }[] = [
    { name: "Mornings", of: mean(readings.filter((one) => one.part === "morning")) },
    { name: "Evenings", of: mean(readings.filter((one) => one.part === "evening")) },
  ];
  const span = (key: "high" | "low") => {
    const values = readings.map((one) => one[key]);
    return `${Math.min(...values)} to ${Math.max(...values)}`;
  };

  const send = () => {
    setFailed(false);
    Share.share({ message: asText(readings, note) }).catch(() => setFailed(true));
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <Head title="For the doctor" onBack={onBack} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <Text maxFontSizeMultiplier={1.3} style={styles.span}>
          Average of {readings.length} readings, 1 to {TODAY} {MONTH}
        </Text>
        {all && (
          <Text maxFontSizeMultiplier={1.05} style={styles.number}>
            {all.high}/{all.low}
          </Text>
        )}

        <View style={[styles.row, styles.names]}>
          <Text style={[styles.cell, styles.first]}> </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.cell}>
            Upper
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.cell}>
            Lower
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.cell}>
            Pulse
          </Text>
        </View>
        {rows.map(({ name, of }) => (
          <View key={name} style={styles.row}>
            <Text maxFontSizeMultiplier={1.15} style={[styles.first, styles.name]}>
              {name}
              {"\n"}
              <Text style={styles.count}>{of?.count ?? 0} readings</Text>
            </Text>
            {(["high", "low", "pulse"] as const).map((key) => (
              <Text key={key} maxFontSizeMultiplier={1.1} style={styles.value}>
                {of ? of[key] : "none"}
              </Text>
            ))}
          </View>
        ))}
        <Text maxFontSizeMultiplier={1.3} style={styles.range}>
          Upper number from {span("high")}, lower from {span("low")}.
        </Text>

        <Text maxFontSizeMultiplier={1.2} style={styles.label}>
          A note to go with it
        </Text>
        <TextInput
          aria-label="A note to go with it"
          value={note}
          onChangeText={onNote}
          multiline
          placeholder="Tablets, sleep, anything that changed"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.4}
          style={styles.note}
        />
        <Text maxFontSizeMultiplier={1.3} style={[styles.help, styles.last]}>
          Feeling unwell? Do not wait for the visit, call your emergency number.
        </Text>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {failed && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.help}>
            Nothing was sent. You can show this page instead.
          </Text>
        )}
        <Action label="Send with every reading" onPress={send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20 },
  span: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  number: {
    ...tight,
    marginLeft: -3,
    fontFamily: fonts.number,
    fontSize: 80,
    lineHeight: 96,
    fontVariant: ["tabular-nums"],
    color: colors.blue,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  names: { marginTop: 6, paddingVertical: 8 },
  first: { flex: 1.7, textAlign: "left" },
  cell: {
    ...tight,
    flex: 1,
    textAlign: "right",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  count: { fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  value: {
    ...tight,
    flex: 1,
    textAlign: "right",
    fontFamily: fonts.number,
    fontSize: 24,
    lineHeight: 30,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  range: {
    ...tight,
    marginTop: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  label: { ...tight, marginTop: 24, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  note: {
    ...tight,
    minHeight: 76,
    marginTop: 8,
    padding: 14,
    borderRadius: 16,
    textAlignVertical: "top",
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    backgroundColor: colors.claySoft,
    color: colors.ink,
  },
  foot: { gap: 12, paddingHorizontal: 20, paddingTop: 10 },
  last: { marginTop: 16 },
  help: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
});
