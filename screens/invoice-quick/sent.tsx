import { Send } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dueWords, euros, type Invoice, number, reminder } from "./data";
import { Bar, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Way } from "./way";

const TITLES = ["has it", "has seen it", "got your note", "has paid"] as const;

type Props = {
  invoice: Invoice;
  onRemind: () => void;
  onPaid: () => void;
  onBack: () => void;
};

export function Sent({ invoice, onRemind, onPaid, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [text, setText] = useState(reminder(invoice));
  const title = Math.min(width * 0.1, height * 0.056, 42);
  const waiting = invoice.step < 2;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <View style={[styles.between, { paddingTop: insets.top }]}>
        <Bar title={number(invoice.id)} onBack={onBack} />
        {invoice.step < 3 && (
          <Pressable
            role="button"
            onPress={onPaid}
            style={({ pressed }) => [styles.paid, pressed && { opacity: 0.5 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.paidWord}>
              Mark as paid
            </Text>
          </Pressable>
        )}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
        >
          {`${invoice.client}\n${TITLES[invoice.step]}`}
        </Text>
        <View style={styles.sums}>
          <Text maxFontSizeMultiplier={1.2} style={styles.sum}>
            {euros(invoice.sum)}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.due}>
            {dueWords(invoice)}
          </Text>
        </View>
        <Way step={invoice.step} when={invoice.when} />
        {waiting && (
          <TextInput
            aria-label="Your reminder"
            multiline
            value={text}
            onChangeText={setText}
            maxFontSizeMultiplier={1.3}
            selectionColor={colors.greenDeep}
            style={styles.note}
          />
        )}
      </ScrollView>
      {waiting ? (
        <Foot word="Send this reminder" icon={Send} off={!text.trim()} onPress={onRemind} />
      ) : (
        <Foot word="Back to all invoices" onPress={onBack} />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  paid: { minHeight: 48, justifyContent: "center", paddingHorizontal: 20 },
  paidWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.greenDeep },
  scroll: { paddingTop: 8, paddingBottom: 8 },
  title: { ...tight, paddingHorizontal: 20, fontFamily: fonts.strong, color: colors.ink },
  sums: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 14,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
  sum: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  due: { ...tight, fontFamily: fonts.body, fontSize: 19, color: colors.muted },
  note: {
    ...tight,
    minHeight: 190,
    marginTop: 20,
    marginHorizontal: 12,
    padding: 18,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    textAlignVertical: "top",
    color: colors.ink,
    backgroundColor: colors.paper,
    borderRadius: 3,
  },
});
