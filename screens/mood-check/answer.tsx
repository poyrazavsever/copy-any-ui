import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { fonts, ink, MOODS, tight } from "./theme";

type Props = {
  chosen: number;
  note: string;
  onChoose: (mood: number) => void;
  onNote: (note: string) => void;
};

/** Five dots, for those who would rather tap than drag, and one line for a note. */
export function Answer({ chosen, note, onChoose, onNote }: Props) {
  return (
    <>
      <View role="radiogroup" aria-label="Pick a mood" style={styles.dots}>
        {MOODS.map((one, index) => (
          <Pressable
            key={one.word}
            role="radio"
            aria-checked={index === chosen}
            aria-label={one.word}
            onPress={() => onChoose(index)}
            style={styles.dotRoom}
          >
            <View style={[styles.dot, index === chosen && styles.dotOn]} />
          </Pressable>
        ))}
      </View>
      <TextInput
        aria-label="A line about today"
        placeholder="A line about it"
        placeholderTextColor={`${ink}CC`}
        value={note}
        onChangeText={onNote}
        maxLength={80}
        returnKeyType="done"
        maxFontSizeMultiplier={1.3}
        style={styles.note}
      />
    </>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: "row", marginLeft: -14 },
  dotRoom: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  dot: { width: 14, height: 14, borderWidth: 2.5, borderColor: ink, borderRadius: 7 },
  dotOn: { width: 24, height: 24, backgroundColor: ink, borderRadius: 12 },
  note: {
    ...tight,
    height: 52,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: fonts.body,
    fontSize: 19,
    color: ink,
    borderBottomWidth: 2,
    borderBottomColor: ink,
  },
});
