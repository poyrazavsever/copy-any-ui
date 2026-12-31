import { X } from "lucide-react-native";
import type { ReactNode } from "react";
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
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAY_NAMES, type Draft, LETTERS, TIMES } from "./data";
import { BigButton, RoundButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** The colour the habit is going to wear. */
  color: string;
  draft: Draft;
  onDraft: (draft: Draft) => void;
  onAdd: () => void;
  onClose: () => void;
};

/** Three questions: what, how often and when. */
export function NewHabit({ color, draft, onDraft, onAdd, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const size = Math.min(width * 0.135, 58);
  const count = draft.days.filter(Boolean).length;
  const often = count === 7 ? "Every day" : count === 1 ? "Once a week" : `${count} days a week`;
  const flip = (day: number) =>
    onDraft({ ...draft, days: draft.days.map((on, i) => (i === day ? !on : on)) });

  // Seven circles need all of a small phone.
  const round = Math.min((width - 12) / 7, 48);
  const day = { width: round, height: round, borderRadius: round / 2 };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.page, { backgroundColor: color }]}
    >
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.heading}>
          New habit
        </Text>
        <RoundButton icon={X} label="Close" onPress={onClose} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextInput
          value={draft.name}
          onChangeText={(name) => onDraft({ ...draft, name: name.replace(/\n/g, "") })}
          aria-label="What do you want to do?"
          placeholder="What do you want to do?"
          placeholderTextColor="#2F5847"
          maxLength={32}
          multiline
          submitBehavior="blurAndSubmit"
          returnKeyType="done"
          maxFontSizeMultiplier={1.15}
          style={[styles.input, { fontSize: size, lineHeight: size * 1.15, height: size * 3.7 }]}
        />

        <Question side={width > 350 ? 16 : 6} word={count === 0 ? "Pick a day" : often}>
          {LETTERS.map((letter, i) => (
            <Choice
              key={DAY_NAMES[i]}
              shape={day}
              role="checkbox"
              word={letter}
              label={DAY_NAMES[i]}
              on={draft.days[i] ?? false}
              onPress={() => flip(i)}
            />
          ))}
        </Question>
        <Question
          side={12}
          word={`In the ${draft.when.toLowerCase()}`.replace("In the midday", "At midday")}
        >
          {TIMES.map((time) => (
            <Choice
              key={time}
              role="radio"
              word={time}
              on={draft.when === time}
              onPress={() => onDraft({ ...draft, when: time })}
            />
          ))}
        </Question>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <BigButton word="Add habit" off={draft.name.trim() === "" || count === 0} onPress={onAdd} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Question({ word, side, children }: { word: string; side: number; children: ReactNode }) {
  return (
    <View style={styles.question}>
      <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.answer}>
        {word}
      </Text>
      <View style={[styles.choices, { paddingHorizontal: side }]}>{children}</View>
    </View>
  );
}

type ChoiceProps = {
  role: "checkbox" | "radio";
  word: string;
  label?: string;
  shape?: ViewStyle;
  on: boolean;
  onPress: () => void;
};

function Choice({ role, word, label = word, shape, on, onPress }: ChoiceProps) {
  return (
    <Pressable
      role={role}
      aria-label={label}
      aria-checked={on}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        role === "radio" ? styles.wide : shape,
        on && styles.on,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.1}
        style={[styles.choiceWord, { color: on ? colors.cream : colors.ink }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 22,
    paddingRight: 16,
  },
  heading: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  content: { flexGrow: 1, paddingBottom: 16 },
  input: {
    ...tight,
    flexGrow: 1,
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 22,
    paddingVertical: 0,
    fontFamily: fonts.heavy,
    letterSpacing: -2,
    textAlignVertical: "top",
    color: colors.ink,
  },
  question: { gap: 12, paddingTop: 22 },
  answer: {
    ...tight,
    paddingHorizontal: 22,
    fontFamily: fonts.bold,
    fontSize: 22,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  choices: { flexDirection: "row", justifyContent: "space-between" },
  choice: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  wide: { flex: 1, marginHorizontal: 4, minHeight: 54, borderRadius: 27 },
  on: { backgroundColor: colors.ink },
  choiceWord: { ...tight, fontFamily: fonts.bold, fontSize: 16 },
  foot: { paddingTop: 6, paddingHorizontal: 16 },
});
