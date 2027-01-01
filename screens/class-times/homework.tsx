import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Add } from "./add";
import { dueName, SUBJECTS, type Work } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { work: Work[]; onChange: (work: Work[]) => void };

/** What has to be handed in, under the day it is due. */
export function Homework({ work, onChange }: Props) {
  const insets = useSafeAreaInsets();
  const [fresh, setFresh] = useState<number | null>(null);
  const days = [...new Set(work.map((one) => one.due))].sort((a, b) => a - b);
  const edit = (id: number, part: Partial<Work>) =>
    onChange(work.map((one) => (one.id === id ? { ...one, ...part } : one)));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        {days.map((due) => (
          <View key={due} style={styles.group}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.day}>
              {dueName(due)}
            </Text>
            {work
              .filter((one) => one.due === due)
              .map((one) => (
                <View key={one.id} style={styles.row}>
                  <Pressable
                    role="checkbox"
                    aria-checked={one.done}
                    aria-label={`${SUBJECTS[one.subject].name}. ${one.text}`}
                    onPress={() => edit(one.id, { done: !one.done })}
                    style={styles.tick}
                  >
                    <View style={[styles.box, one.done && styles.boxOn]}>
                      {one.done && <Check size={20} strokeWidth={3.5} color={colors.chalk} />}
                    </View>
                  </Pressable>
                  <View style={styles.words}>
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[styles.subject, one.done && styles.done]}
                    >
                      {SUBJECTS[one.subject].name}
                    </Text>
                    {one.id === fresh ? (
                      <TextInput
                        aria-label="What is the homework"
                        placeholder="What is it? You can write it later"
                        placeholderTextColor={colors.muted}
                        maxFontSizeMultiplier={1.3}
                        value={one.text}
                        onChangeText={(text) => edit(one.id, { text })}
                        style={[styles.text, styles.input]}
                      />
                    ) : (
                      one.text !== "" && (
                        <Text
                          maxFontSizeMultiplier={1.3}
                          style={[styles.text, one.done && styles.done]}
                        >
                          {one.text}
                        </Text>
                      )
                    )}
                  </View>
                </View>
              ))}
          </View>
        ))}
      </ScrollView>
      <Add
        onAdd={(subject, due) => {
          const id = Math.max(0, ...work.map((one) => one.id)) + 1;
          setFresh(id);
          onChange([...work, { id, subject, due, text: "", done: false }]);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  group: { paddingBottom: 22 },
  day: {
    ...tight,
    paddingBottom: 6,
    fontFamily: fonts.head,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  row: { flexDirection: "row", borderTopWidth: 1.5, borderTopColor: colors.line },
  tick: { width: 46, minHeight: 72, paddingTop: 14 },
  box: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    borderWidth: 2.5,
    borderColor: colors.ink,
  },
  boxOn: { backgroundColor: colors.ink },
  words: { flex: 1, paddingVertical: 13 },
  subject: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  text: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  input: { minHeight: 44, padding: 0 },
  done: { color: colors.muted, textDecorationLine: "line-through" },
});
