import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = {
  word: string;
  /** Read out when the word alone is not enough. */
  label?: string;
  quiet?: boolean;
  off?: boolean;
  tall?: boolean;
  onPress: () => void;
};

/** Blue gives water or finishes a job; quiet is everything else. */
export function Button({ word, label, quiet = false, off = false, tall = false, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={label ?? word}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tall && styles.tall,
        quiet && styles.quiet,
        pressed && { backgroundColor: quiet ? colors.line : colors.waterDeep },
        off && { backgroundColor: colors.shade },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[
          styles.word,
          tall && styles.tallWord,
          quiet && { color: colors.ink },
          off && { color: colors.muted },
        ]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.water,
    borderRadius: 14,
  },
  quiet: { backgroundColor: colors.wall },
  tall: { minHeight: 56, flexGrow: 1, borderRadius: 18 },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.wall },
  tallWord: { fontSize: 18 },
});
