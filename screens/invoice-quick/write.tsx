import { Plus } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bill, type Draft, euros, type Line, ME, number, TAX, TERMS, TODAY } from "./data";
import { LineRow } from "./line-row";
import { Bar, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  id: number;
  draft: Draft;
  onChange: (draft: Draft) => void;
  onSend: () => void;
  onBack: () => void;
};

/** The sheet of paper is the form: what you see is what the client gets. */
export function Write({ id, draft, onChange, onSend, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(draft.lines[0]?.id ?? 0);
  const { work, tax, total } = bill(draft.lines);

  const changeLine = (line: Line, part: Partial<Line>) =>
    onChange({
      ...draft,
      lines: draft.lines.map((one) => (one.id === line.id ? { ...one, ...part } : one)),
    });
  const addLine = () => {
    const next = Math.max(0, ...draft.lines.map((line) => line.id)) + 1;
    onChange({ ...draft, lines: [...draft.lines, { id: next, name: "", count: 1, price: 0 }] });
    setOpen(next);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <View style={{ paddingTop: insets.top }}>
        <Bar title="New invoice" onBack={onBack} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <View style={styles.paper}>
          <View style={styles.between}>
            <Text maxFontSizeMultiplier={1.2} style={styles.small}>
              {`${ME}\n${TODAY}`}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.small}>
              {number(id)}
            </Text>
          </View>
          <TextInput
            aria-label="Client"
            value={draft.client}
            onChangeText={(client) => onChange({ ...draft, client })}
            placeholder="Who is it for?"
            placeholderTextColor={colors.muted}
            maxFontSizeMultiplier={1.1}
            selectionColor={colors.greenDeep}
            style={styles.client}
          />
          <Text aria-hidden maxFontSizeMultiplier={1.2} style={styles.small}>
            Pays within
          </Text>
          <View role="radiogroup" aria-label="Days to pay" style={styles.terms}>
            {TERMS.map((days) => {
              const on = days === draft.days;
              return (
                <Pressable
                  key={days}
                  role="radio"
                  aria-checked={on}
                  onPress={() => onChange({ ...draft, days })}
                  style={[styles.term, on && { backgroundColor: colors.ink }]}
                >
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.termWord, on && { color: colors.paper }]}
                  >
                    {`${days} days`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.lines}>
            {draft.lines.map((line) => (
              <LineRow
                key={line.id}
                line={line}
                open={line.id === open}
                onOpen={() => setOpen(line.id)}
                onChange={(part) => changeLine(line, part)}
                onRemove={() =>
                  onChange({ ...draft, lines: draft.lines.filter((one) => one.id !== line.id) })
                }
              />
            ))}
            <Pressable
              role="button"
              onPress={addLine}
              style={({ pressed }) => [styles.add, pressed && { opacity: 0.5 }]}
            >
              <Plus size={20} strokeWidth={2.2} color={colors.greenDeep} />
              <Text maxFontSizeMultiplier={1.3} style={styles.addWord}>
                Add a line
              </Text>
            </Pressable>
          </View>
          <Sum word="Work" value={work} />
          <Sum word={`Tax, ${TAX}%`} value={tax} />
          <View style={[styles.between, styles.total]}>
            <Text maxFontSizeMultiplier={1.1} style={styles.totalWord}>
              To pay
            </Text>
            <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.totalSum}>
              {euros(total)}
            </Text>
          </View>
        </View>
      </ScrollView>
      <Foot
        green
        word={draft.client.trim() ? `Send to ${draft.client.trim()}` : "Send"}
        off={total === 0 || !draft.client.trim()}
        onPress={onSend}
      />
    </KeyboardAvoidingView>
  );
}

function Sum({ word, value }: { word: string; value: number }) {
  return (
    <View style={styles.between}>
      <Text maxFontSizeMultiplier={1.2} style={styles.small}>
        {word}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={[styles.small, styles.figures]}>
        {euros(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  scroll: { paddingHorizontal: 12, paddingBottom: 8 },
  paper: { padding: 20, backgroundColor: colors.paper, borderRadius: 3 },
  between: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.muted },
  figures: { fontVariant: ["tabular-nums"], color: colors.ink },
  client: {
    ...tight,
    minHeight: 48,
    marginTop: 10,
    paddingVertical: 0,
    fontFamily: fonts.strong,
    fontSize: 30,
    color: colors.ink,
  },
  terms: { flexDirection: "row", gap: 6, marginTop: 6 },
  term: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.page,
    borderRadius: 3,
  },
  termWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.ink },
  lines: { marginTop: 18, marginBottom: 10 },
  add: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8 },
  addWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.greenDeep },
  total: {
    alignItems: "center",
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 2,
    borderColor: colors.ink,
  },
  totalWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  totalSum: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 28,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
