import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && { backgroundColor: colors.pinkDeep },
        off && { backgroundColor: colors.petrolLight },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.pink,
    borderRadius: 22,
  },
  word: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 18,
    textAlign: "center",
    color: colors.ink,
  },
});
