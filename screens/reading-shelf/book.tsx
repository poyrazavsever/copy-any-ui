import { Minus, Plus } from "lucide-react-native";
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
import { type Book, count } from "./data";
import { Edge } from "./edge";
import { Back, Main } from "./parts";
import { colors, fonts, tight } from "./theme";

export type Session = { page: number; minutes: number; note: string };

type Props = {
  book: Book;
  /** The page this day began on. */
  from: number;
  minutes: number;
  onSave: (session: Session) => void;
  onBack: () => void;
};

export function BookPage({ book, from, minutes: first, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(book.page);
  const [minutes, setMinutes] = useState(first);
  const [note, setNote] = useState(book.note);
  const size = Math.min(width * 0.3, height * 0.155, 128);
  const done = page === book.pages;
  const turn = (by: number) => setPage(Math.min(book.pages, Math.max(0, page + by)));

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 4 }]}
      >
        <Back color={colors.ink} onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {book.title}
        </Text>

        <View style={styles.at}>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.number, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {page}
          </Text>
          <View style={styles.steps}>
            <Step label="One page back" onPress={() => turn(-1)} />
            <Step label="One page on" more onPress={() => turn(1)} />
          </View>
        </View>
        <Text style={styles.of}>
          {done
            ? `The last page of ${book.pages}`
            : `of ${book.pages}, ${count(book.pages - page, "page")} to go`}
        </Text>
        <Edge page={page} pages={book.pages} onChange={setPage} />

        <View style={styles.today}>
          <View style={{ flex: 1 }}>
            <Text style={styles.strong}>{minutes} minutes today</Text>
            <Text style={styles.plain}>{count(Math.max(0, page - from), "page")} read</Text>
          </View>
          <View style={styles.steps}>
            <Step label="Five minutes less" onPress={() => setMinutes(Math.max(0, minutes - 5))} />
            <Step label="Five minutes more" more onPress={() => setMinutes(minutes + 5)} />
          </View>
        </View>

        <TextInput
          aria-label="Note about this book"
          value={note}
          onChangeText={setNote}
          placeholder="A line to remember"
          placeholderTextColor={colors.muted}
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          maxFontSizeMultiplier={1.4}
          style={styles.note}
        />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main
          dark
          label={done && book.page < book.pages ? "I finished it" : "Save"}
          onPress={() => onSave({ page, minutes, note })}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

type StepProps = { label: string; more?: boolean; onPress: () => void };

function Step({ label, more, onPress }: StepProps) {
  const Icon = more ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && { backgroundColor: colors.paperDeep }]}
    >
      <Icon size={22} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 12 },
  title: { ...tight, fontFamily: fonts.title, fontSize: 26, lineHeight: 34, color: colors.ink },
  at: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  number: { ...tight, fontFamily: fonts.title, letterSpacing: -3, color: colors.coralDeep },
  of: {
    ...tight,
    marginBottom: 18,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  steps: { flexDirection: "row", gap: 8 },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 4,
  },
  today: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.paperDeep,
  },
  strong: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, color: colors.ink },
  plain: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  note: {
    ...tight,
    minHeight: 120,
    paddingTop: 18,
    paddingHorizontal: 0,
    fontFamily: fonts.title,
    fontSize: 19,
    lineHeight: 29,
    color: colors.ink,
  },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
});
