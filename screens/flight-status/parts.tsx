import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Button({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.navySoft }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Bar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={24} strokeWidth={2.2} color={colors.navy} />
      </Pressable>
      <Text maxFontSizeMultiplier={1.2} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

type Choice<Id extends string> = { id: Id; word: string };
type PickProps<Id extends string> = {
  label: string;
  choices: Choice<Id>[];
  picked: Id;
  ground: string;
  onPick: (id: Id) => void;
};

/** Two or three words side by side, one of them chosen. */
export function Pick<Id extends string>({ label, choices, picked, ground, onPick }: PickProps<Id>) {
  return (
    <View role="radiogroup" aria-label={label} style={[styles.pick, { backgroundColor: ground }]}>
      {choices.map(({ id, word }) => (
        <Pressable
          key={id}
          role="radio"
          aria-checked={id === picked}
          onPress={() => onPick(id)}
          style={[styles.choice, id === picked && { backgroundColor: colors.navy }]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.choiceWord, id === picked && { color: colors.cloud }]}
          >
            {word}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.navy,
    borderRadius: 31,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    textAlign: "center",
    color: colors.cloud,
  },
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 24 },
  back: { width: 44, height: 48, justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 16, color: colors.navy },
  pick: { flexDirection: "row", padding: 4, borderRadius: 28 },
  choice: {
    flexGrow: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 24,
  },
  choiceWord: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.navy },
});
