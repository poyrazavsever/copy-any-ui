import { Check, Plus } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { type Person, type PersonId, type Question, readDate } from "./data";
import { Names } from "./parts";
import { colors, fonts, tight } from "./theme";

type VisitsProps = {
  person: Person;
  questions: Question[];
  onPerson: (id: PersonId) => void;
  onAsked: (id: number) => void;
  onAdd: (text: string) => void;
};

/** The next check as a tooth with the day on it, then the last one and what to ask. */
export function VisitsPage({ person, questions, onPerson, onAsked, onAdd }: VisitsProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [text, setText] = useState("");
  const tooth = Math.min(width * 0.47, height * 0.25, 210);
  const next = readDate(person.next.date);
  const last = readDate(person.last.date);

  const add = () => {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  };

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View style={[styles.next, { paddingTop: insets.top + 8 }]}>
        <Names who={person.id} onPick={onPerson} />
        <View style={styles.visit}>
          <View style={{ width: tooth, height: tooth * 1.14 }}>
            <Svg width="100%" height="100%" viewBox="0 0 200 228">
              <Path d={TOOTH} fill={colors.white} />
            </Svg>
            <Text
              maxFontSizeMultiplier={1}
              style={[styles.date, { top: tooth * 0.14, fontSize: tooth * 0.44 }]}
            >
              {next.day}
            </Text>
          </View>
          <View style={styles.when}>
            <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.month}>
              {next.month}
            </Text>
            <Text maxFontSizeMultiplier={1.25} style={styles.time}>
              {next.weekday}
              {"\n"}at {person.next.time}
            </Text>
            <Text maxFontSizeMultiplier={1.25} style={styles.with}>
              {person.next.who}
              {"\n"}in {next.fromToday} days
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rest}>
        <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.head}>
          To ask
        </Text>
        {questions.map(({ id, text: words, asked }) => (
          <Pressable
            key={id}
            role="checkbox"
            aria-checked={asked}
            aria-label={`Asked: ${words}`}
            onPress={() => onAsked(id)}
            style={({ pressed }) => [styles.question, pressed && { opacity: 0.6 }]}
          >
            <View style={[styles.tick, asked && { backgroundColor: colors.ink }]}>
              {asked && <Check size={18} color={colors.white} strokeWidth={3.4} />}
            </View>
            <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.words, asked && { color: colors.muted }]}
            >
              {words}
            </Text>
          </Pressable>
        ))}
        <View style={styles.add}>
          <TextInput
            aria-label="Add a question"
            value={text}
            onChangeText={setText}
            onSubmitEditing={add}
            submitBehavior="submit"
            placeholder="Add a question"
            placeholderTextColor={colors.muted}
            maxLength={60}
            maxFontSizeMultiplier={1.3}
            returnKeyType="done"
            style={styles.input}
          />
          <Pressable
            role="button"
            aria-label="Add this question"
            onPress={add}
            style={({ pressed }) => [styles.plus, pressed && { opacity: 0.7 }]}
          >
            <Plus size={24} color={colors.white} strokeWidth={3} />
          </Pressable>
        </View>

        <Text role="heading" maxFontSizeMultiplier={1.3} style={[styles.head, styles.lastHead]}>
          Last check
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.words}>
          {last.day} {last.month}. {person.teeth} teeth, {person.last.note}.
        </Text>
      </View>
    </ScrollView>
  );
}

/** A molar from the side: two soft bumps on top, two roots. */
const TOOTH =
  "M100 20C82 20 72 6 48 6C18 6 2 30 2 64C2 104 20 120 27 152C33 182 36 222 56 222C80 222 72 158 100 158C128 158 120 222 144 222C164 222 167 182 173 152C180 120 198 104 198 64C198 30 182 6 152 6C128 6 118 20 100 20Z";

const styles = StyleSheet.create({
  next: { backgroundColor: colors.coral, paddingBottom: 26 },
  visit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  date: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: fonts.bold,
    color: colors.ink,
    letterSpacing: -2,
  },
  when: { flex: 1 },
  month: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 36,
    color: colors.ink,
    letterSpacing: -0.6,
  },
  time: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  with: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  rest: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20 },
  head: { ...tight, fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  lastHead: { marginTop: 26, marginBottom: 4 },
  question: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 6,
  },
  tick: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: colors.ink,
  },
  words: { ...tight, flexShrink: 1, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  add: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    padding: 4,
    borderRadius: 28,
    backgroundColor: colors.seaPale,
  },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 8,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.ink,
  },
  plus: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.ink,
  },
});
