import { X } from "lucide-react-native";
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
import { EXAMPLE } from "./data";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { onCheck: (name: string, text: string) => void; onClose: () => void };

/** Plain fields, so pasting works the way the phone does it and no clipboard permission is asked. */
export function PastePage({ onCheck, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [text, setText] = useState("");

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            Paste a label
          </Text>
          <IconButton icon={X} label="Close" onPress={onClose} />
        </View>
        <Text style={styles.word}>What is it?</Text>
        <TextInput
          aria-label="What is it?"
          value={name}
          onChangeText={setName}
          placeholder="Ginger biscuits"
          placeholderTextColor={colors.muted}
          maxLength={40}
          style={styles.input}
        />
        <Text style={styles.word}>Ingredients, in English</Text>
        <TextInput
          aria-label="Ingredients, in English"
          multiline
          value={text}
          onChangeText={setText}
          placeholder="Everything after the word ingredients, with the line about what it may contain"
          placeholderTextColor={colors.muted}
          textAlignVertical="top"
          style={[styles.input, styles.long]}
        />
        <Pressable
          role="button"
          onPress={() => {
            setName(EXAMPLE.name);
            setText(EXAMPLE.text);
          }}
          style={({ pressed }) => [styles.example, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.exampleWord}>Fill in an example</Text>
        </Pressable>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          word="Check it"
          off={!text.trim()}
          onPress={() => onCheck(name.trim() || "No name", text.trim())}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  head: { flexDirection: "row", alignItems: "center", marginRight: -10 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1.3,
    color: colors.ink,
  },
  word: {
    ...tight,
    marginTop: 20,
    marginBottom: 8,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  input: {
    ...tight,
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
    backgroundColor: colors.pale,
    borderWidth: 1.5,
    borderColor: colors.plum,
    borderRadius: 10,
  },
  long: { flexGrow: 1, minHeight: 160, maxHeight: 320, lineHeight: 25 },
  example: { alignSelf: "flex-start", minHeight: 48, justifyContent: "center", marginTop: 4 },
  exampleWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    color: colors.currant,
    textDecorationLine: "underline",
  },
  foot: { paddingHorizontal: 20, paddingTop: 8 },
});
