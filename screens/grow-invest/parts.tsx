import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = { word: string; color: string; off?: boolean; onPress: () => void };

/** The main button, with the square corners of the whole app. */
export function BigButton({ word, color, off = false, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: off ? colors.raised : color },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, off && { color: colors.words }]}>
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
    borderRadius: 4,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.dark },
});
