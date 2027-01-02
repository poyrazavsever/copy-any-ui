import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

const LOOKS = {
  brick: { back: colors.brick, word: colors.white },
  white: { back: colors.white, word: colors.ink },
  pale: { back: "#E4F3FD", word: colors.ink },
};

type ButtonProps = {
  word: string;
  look: keyof typeof LOOKS;
  off?: boolean;
  /** Takes the free width of its row. */
  wide?: boolean;
  onPress: () => void;
};

export function Button({ word, look, off, wide, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: LOOKS[look].back },
        wide && styles.wide,
        pressed && { transform: [{ scale: 0.97 }] },
        off && { opacity: 0.45 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, { color: LOOKS[look].word }]}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
    >
      <ArrowLeft size={28} strokeWidth={2.4} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    borderRadius: 30,
  },
  wide: { flex: 1 },
  word: { ...tight, fontFamily: fonts.head, fontSize: 20, lineHeight: 26, textAlign: "center" },
  // The arrow itself lines up with the text below it.
  back: { width: 48, height: 48, marginLeft: -4, justifyContent: "center" },
});
