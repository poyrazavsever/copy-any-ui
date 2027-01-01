import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

const LOOKS = {
  pink: { ground: colors.pink, press: colors.pinkDeep, word: colors.ink },
  white: { ground: colors.road, press: colors.muted, word: colors.ink },
  dark: { ground: colors.raised, press: colors.line, word: colors.road },
};

type Props = { word: string; look?: keyof typeof LOOKS; wide?: boolean; onPress: () => void };

/** Big enough for a thumb in a glove. */
export function Button({ word, look = "pink", wide = false, onPress }: Props) {
  const { ground, press, word: color } = LOOKS[look];
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        wide && { flex: 1 },
        { backgroundColor: pressed ? press : ground },
      ]}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.word, { color }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 68, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 20, textAlign: "center" },
});
