import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { PEOPLE, type Person, roomLeft } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  text: string;
  person: Person;
  onText: (text: string) => void;
  onPerson: (person: Person) => void;
};

/** What you type here stands on the card above, and stops where the card ends. */
export function WriteTools({ text, person, onText, onPerson }: Props) {
  const { width } = useWindowDimensions();
  const left = roomLeft(text);
  return (
    <View style={styles.tools}>
      <View style={styles.field}>
        <TextInput
          aria-label="Your words"
          multiline
          value={text}
          onChangeText={(next) => {
            // Shorter is always fine, also when it was too long before.
            if (roomLeft(next) >= 0 || next.length < text.length) onText(next);
          }}
          placeholder="Write something"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.2}
          style={[styles.input, { minHeight: width < 375 ? 176 : 150 }]}
        />
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.left}>
          {left === 0
            ? "The card is full"
            : `${left} ${left === 1 ? "letter" : "letters"} still fit`}
        </Text>
      </View>
      <View role="radiogroup" aria-label="Address on the card" style={styles.people}>
        {PEOPLE.map((one) => {
          const on = one.id === person.id;
          return (
            <Pressable
              key={one.id}
              role="radio"
              aria-checked={on}
              aria-label={`${one.name}, ${one.address.join(", ")}`}
              onPress={() => onPerson(one)}
              style={[styles.person, on && { borderColor: colors.sea }]}
            >
              <Text maxFontSizeMultiplier={1.15} style={[styles.name, on && { color: colors.sea }]}>
                {one.name.split(" ")[0]}
              </Text>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.town}>
                {one.town}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tools: { gap: 16, paddingHorizontal: 16 },
  field: { borderRadius: 4, backgroundColor: colors.card },
  input: {
    ...tight,
    padding: 14,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    textAlignVertical: "top",
    color: colors.ink,
  },
  left: {
    ...tight,
    paddingHorizontal: 14,
    paddingBottom: 12,
    fontFamily: fonts.strong,
    fontSize: 14,
    color: colors.muted,
  },
  people: { flexDirection: "row", gap: 12 },
  person: {
    flex: 1,
    minHeight: 52,
    justifyContent: "center",
    paddingTop: 8,
    borderTopWidth: 3,
    borderColor: colors.line,
  },
  name: { ...tight, fontFamily: fonts.fat, fontSize: 18, lineHeight: 24, color: colors.muted },
  town: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
});
