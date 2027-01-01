import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FIRST, FLOWS, type Log, longDate, SLEEPS } from "./data";
import { Back, Button, Moods } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { day: number; first: Log; onSave: (log: Log) => void; onBack: () => void };

/** One day in plain words. Nothing has to be filled in. */
export function LogPage({ day, first, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [log, setLog] = useState(first);

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 24 }}
      >
        <View style={styles.head}>
          <Back onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.date}>
            {longDate(FIRST, day)}
          </Text>
        </View>

        <Words
          title="Bleeding"
          words={FLOWS}
          picked={log.flow}
          onPick={(flow) => setLog({ ...log, flow })}
        />
        <View style={styles.part}>
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
            Mood
          </Text>
          <Moods mood={log.mood} onPick={(mood) => setLog({ ...log, mood })} />
        </View>
        <Words
          title="I slept"
          words={SLEEPS}
          picked={log.sleep}
          onPick={(sleep) => setLog({ ...log, sleep })}
        />
        <View style={styles.part}>
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
            Note
          </Text>
          <TextInput
            aria-label="Note"
            multiline
            value={log.note ?? ""}
            onChangeText={(note) => setLog({ ...log, note })}
            placeholder="Anything worth remembering"
            placeholderTextColor={colors.muted}
            selectionColor={colors.rose}
            style={styles.note}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Button label="Save" onPress={() => onSave(log)} />
      </View>
    </KeyboardAvoidingView>
  );
}

type WordsProps<Word extends string> = {
  title: string;
  words: Word[];
  picked?: Word;
  onPick: (word: Word | undefined) => void;
};

/** A few words, one of them yours. Tap it again to leave it open. */
function Words<Word extends string>({ title, words, picked, onPick }: WordsProps<Word>) {
  return (
    <View style={styles.part}>
      <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
        {title}
      </Text>
      <View style={styles.words}>
        {words.map((word) => {
          const on = word === picked;
          return (
            <Pressable
              key={word}
              role="button"
              aria-pressed={on}
              onPress={() => onPick(on ? undefined : word)}
              style={({ pressed }) => [styles.word, on && styles.on, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={[styles.wordText, on && styles.onText]}>
                {word}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: 10, paddingRight: 24 },
  date: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 20, color: colors.plum },
  part: { paddingHorizontal: 24, paddingTop: 22, gap: 8 },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.plum },
  words: { flexDirection: "row", gap: 6 },
  word: {
    flex: 1,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#F8E7DC",
  },
  on: { backgroundColor: colors.plum },
  wordText: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  onText: { fontFamily: fonts.bold, color: colors.cream },
  note: {
    ...tight,
    minHeight: 84,
    padding: 0,
    paddingTop: 2,
    textAlignVertical: "top",
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.plum,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.rose,
  },
  foot: { paddingHorizontal: 24, paddingTop: 8 },
});
